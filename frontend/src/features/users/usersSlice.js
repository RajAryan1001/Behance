import { apiThunk } from '../../api/thunk'
import { createSelector, createSlice } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { dataLoaded } from '../../app/actions'
import { ME_ID } from '../auth/authSlice'

// Creators come from GET /users; the follow graph from GET /users/follow-graph.
// Edges: [followerId, followeeId]
export const toggleFollow = apiThunk('users/toggleFollow', async (targetId, { getState }) => {
  const nowFollowing = getState().users.follows.some(([a, b]) => a === ME_ID && b === targetId)
  if (nowFollowing) await api.post(`/users/${targetId}/follow`)
  else await api.delete(`/users/${targetId}/follow`)
  return { targetId, following: nowFollowing }
})

const flip = (state, targetId) => {
  const i = state.follows.findIndex(([a, b]) => a === ME_ID && b === targetId)
  if (i >= 0) state.follows.splice(i, 1)
  else state.follows.push([ME_ID, targetId])
}

const usersSlice = createSlice({
  name: 'users',
  initialState: { items: [], follows: [] },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => {
      state.items = payload.users
      state.follows = payload.follows
    })
    // Optimistic, rolled back on failure
    b.addCase(toggleFollow.pending, (state, { meta }) => flip(state, meta.arg))
    b.addCase(toggleFollow.rejected, (state, { meta }) => flip(state, meta.arg))
  },
})

const selectItems = (s) => s.users.items
const selectFollows = (s) => s.users.follows
const selectMe = (s) => s.auth.user

/** Every creator; the signed-in user's entry is the fresher auth.user. */
export const selectAllUsers = createSelector([selectItems, selectMe], (items, me) =>
  me ? [...items.filter((u) => u.id !== ME_ID), me] : items.filter((u) => u.id !== ME_ID),
)

export const selectUserById = (id) => (s) => selectAllUsers(s).find((u) => u.id === id)
export const selectUserByUsername = (username) => (s) => selectAllUsers(s).find((u) => u.username === username)

export const selectIsFollowing = (targetId) => (s) => !!s.auth.user && s.users.follows.some(([a, b]) => a === ME_ID && b === targetId)

export const selectFollowCounts = createSelector([selectFollows], (follows) => {
  const out = {}
  follows.forEach(([a, b]) => {
    out[a] = out[a] || { followers: 0, following: 0 }
    out[b] = out[b] || { followers: 0, following: 0 }
    out[a].following += 1
    out[b].followers += 1
  })
  return out
})

export const selectFollowerIds = (id) => (s) => s.users.follows.filter(([, b]) => b === id).map(([a]) => a)
export const selectFollowingIds = (id) => (s) => s.users.follows.filter(([a]) => a === id).map(([, b]) => b)

export default usersSlice.reducer
