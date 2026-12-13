import { apiThunk } from '../../api/thunk'
import { createSlice } from '@reduxjs/toolkit'
import { api, clearSession, ensureUploaded, http, setSession, toClient } from '../../api/client'
import { clearUserData } from '../../app/actions'
// bootstrap.js imports this slice too; the cycle is safe because reloadData is only used inside thunks
import { reloadData } from '../../app/bootstrap'
import { disconnectRealtime } from '../../app/realtime'

// The signed-in user is always 'me' inside the app (the API client translates the real id), so
// ownership checks such as `project.ownerId === ME_ID` work the same as in the original demo.
export const ME_ID = 'me'

// Demo account created by `npm run seed` in the backend
export const DEMO_CREDENTIALS = { email: 'alex@creativehub.demo', password: 'Password@123' }

const initialState = {
  user: null,
  onboardingDone: false,
  // 'booting' until the first session check + data load finishes
  status: 'booting', // booting | ready | error
  error: null,
}

/** Store the session from an auth response and return the user (with id 'me'). */
const startSession = ({ user, accessToken }) => {
  setSession({ token: accessToken, userId: user.id })
  return toClient(user)
}

const authCall = (url) => async (body) => startSession(await http.post(url, body).then((r) => r.data.data))

// Sign in, then reload everything so the store holds this user's data (drafts, inbox, bids…)
const signIn = async (url, body, dispatch) => {
  const user = await authCall(url)(body)
  dispatch(sessionLoaded(user))
  await dispatch(reloadData())
  return user
}

export const register = apiThunk('auth/register', ({ name, email, password }, { dispatch }) => signIn('/auth/register', { name, email, password }, dispatch))

export const login = apiThunk('auth/login', ({ email, password }, { dispatch }) => signIn('/auth/login', { email, password }, dispatch))

export const loginAsDemo = () => login(DEMO_CREDENTIALS)

export const logout = apiThunk('auth/logout', async (_arg, { dispatch }) => {
  try {
    await http.post('/auth/logout')
  } finally {
    clearSession()
    disconnectRealtime()
    dispatch(clearUserData())
  }
  await dispatch(reloadData())
})

export const updateProfile = apiThunk('auth/updateProfile', async (changes) => {
  const body = { ...changes }
  delete body.pro // Pro is changed through the Pro trial endpoints
  if (body.avatar) body.avatar = await ensureUploaded(body.avatar)
  if (body.cover) body.cover = await ensureUploaded(body.cover)
  return api.patch('/users/me', body)
})

export const completeOnboarding = apiThunk('auth/completeOnboarding', async (changes) => {
  const body = { ...changes }
  if (body.avatar) body.avatar = await ensureUploaded(body.avatar)
  return api.post('/users/me/onboarding', body)
})

export const startProTrial = apiThunk('auth/startProTrial', () => api.post('/marketplace/pro/trial'))
export const cancelPro = apiThunk('auth/cancelPro', () => api.delete('/marketplace/pro'))

/** Returns `{ message, devOtp? }` — devOtp is only sent by a backend running outside production. */
export const requestPasswordReset = (email) => api.post('/auth/forgot-password', { email })
export const verifyResetCode = (email, otp) => api.post('/auth/verify-reset-otp', { email, otp })
export const resetPassword = (email, otp, password) => api.post('/auth/reset-password', { email, otp, password })

export const changePassword = apiThunk('auth/changePassword', async ({ currentPassword, newPassword }) =>
  startSession(await http.post('/auth/change-password', { currentPassword, newPassword }).then((r) => r.data.data)),
)

export const deleteAccount = apiThunk('auth/deleteAccount', async (password, { dispatch }) => {
  await api.delete('/users/me', { password })
  clearSession()
  disconnectRealtime()
  dispatch(clearUserData())
  await dispatch(reloadData())
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionLoaded(state, { payload }) {
      state.user = payload
      state.onboardingDone = !!payload?.onboardingDone
    },
    sessionEnded(state) {
      state.user = null
      state.onboardingDone = false
    },
    setBootStatus(state, { payload: { status, error = null } }) {
      state.status = status
      state.error = error
    },
  },
  extraReducers: (b) => {
    const setUser = (state, { payload }) => {
      state.user = payload
      state.onboardingDone = !!payload?.onboardingDone
    }
    b.addCase(register.fulfilled, setUser)
    b.addCase(login.fulfilled, setUser)
    b.addCase(changePassword.fulfilled, setUser)
    b.addCase(logout.fulfilled, (state) => {
      state.user = null
      state.onboardingDone = false
    })
    b.addCase(deleteAccount.fulfilled, (state) => {
      state.user = null
      state.onboardingDone = false
    })
    b.addCase(updateProfile.fulfilled, setUser)
    b.addCase(completeOnboarding.fulfilled, setUser)
    b.addCase(startProTrial.fulfilled, (state, { payload }) => {
      if (state.user) Object.assign(state.user, payload)
    })
    b.addCase(cancelPro.fulfilled, (state) => {
      if (state.user) Object.assign(state.user, { pro: false, proUntil: null })
    })
  },
})

export const { sessionLoaded, sessionEnded, setBootStatus } = authSlice.actions
export const selectCurrentUser = (s) => s.auth.user
export const selectIsAuthed = (s) => !!s.auth.user
export default authSlice.reducer
