import { apiThunk } from '../../api/thunk'
import { createSlice } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { dataLoaded, clearUserData } from '../../app/actions'

// Career-resource progress for the signed-in user (server: /api/resources/me and friends).
const initialState = {
  savedArticles: [],
  quizResult: null,
  completedCourses: [],
  registeredEvents: [],
  commissionApplications: [],
  apprenticeship: null,
  joinedCommunity: false,
  payoutsConnected: false,
  mentorApplication: null,
  hostRequest: null,
}

/** GET /resources/me → store shape (server keys → the ids the UI uses). */
export const mapResourceState = (r) => ({
  savedArticles: r.savedArticles || [],
  quizResult: r.quizResult ?? null,
  completedCourses: r.completedCourses || [],
  registeredEvents: r.registeredEvents || [],
  commissionApplications: (r.commissionApplications || []).map(({ commissionKey, createdAt, ...a }) => ({ ...a, id: commissionKey, appId: a.id, at: a.at || createdAt })),
  apprenticeship: r.apprenticeship ? { ...r.apprenticeship, positionId: r.apprenticeship.positionKey, at: r.apprenticeship.at || r.apprenticeship.createdAt } : null,
  joinedCommunity: !!r.joinedCommunity,
  payoutsConnected: !!r.payoutsConnected,
  mentorApplication: r.mentorApplication || null,
  hostRequest: r.hostRequest || null,
})

const refresh = async () => mapResourceState(await api.get('/resources/me'))

export const toggleSaveArticle = apiThunk('resources/toggleSaveArticle', async (slug) => {
  await api.post(`/resources/articles/${encodeURIComponent(slug)}/save`)
  return refresh()
})
export const setQuizResult = apiThunk('resources/setQuizResult', async (result) => {
  await api.put('/resources/quiz', { result })
  return refresh()
})
export const toggleCourseComplete = apiThunk('resources/toggleCourseComplete', async (slug) => {
  await api.post(`/resources/courses/${encodeURIComponent(slug)}/complete`)
  return refresh()
})
export const toggleEvent = apiThunk('resources/toggleEvent', async (key) => {
  await api.post(`/resources/events/${encodeURIComponent(key)}/register`)
  return refresh()
})
export const applyCommission = apiThunk('resources/applyCommission', async ({ id, portfolio, pitch, agree }) => {
  await api.post(`/resources/commissions/${encodeURIComponent(id)}/apply`, { portfolio, pitch, agree: !!agree })
  return refresh()
})
export const withdrawCommission = apiThunk('resources/withdrawCommission', async (id) => {
  await api.delete(`/resources/commissions/${encodeURIComponent(id)}/apply`)
  return refresh()
})
export const applyApprenticeship = apiThunk('resources/applyApprenticeship', async ({ positionId }) => {
  await api.post('/resources/apprenticeship/apply', { positionId })
  return refresh()
})
export const withdrawApprenticeship = apiThunk('resources/withdrawApprenticeship', async () => {
  await api.delete('/resources/apprenticeship/apply')
  return refresh()
})
export const togglePayouts = apiThunk('resources/togglePayouts', async () => {
  await api.post('/resources/payouts/toggle')
  return refresh()
})
export const toggleCommunity = apiThunk('resources/toggleCommunity', async () => {
  await api.post('/resources/community/toggle')
  return refresh()
})
export const submitMentor = apiThunk('resources/submitMentor', async (data) => {
  if (data) await api.put('/resources/mentor', { ...data, years: Number(data.years) || 0 })
  else await api.delete('/resources/mentor')
  return refresh()
})
export const submitHost = apiThunk('resources/submitHost', async (data) => {
  if (data) await api.put('/resources/host', data)
  else await api.delete('/resources/host')
  return refresh()
})

const resourcesSlice = createSlice({
  name: 'resources',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => ({ ...initialState, ...(payload.resources || {}) }))
    b.addCase(clearUserData, () => initialState)
    b.addMatcher(
      (a) => a.type.startsWith('resources/') && a.type.endsWith('/fulfilled'),
      (_state, { payload }) => ({ ...initialState, ...payload }),
    )
  },
})

export default resourcesSlice.reducer
