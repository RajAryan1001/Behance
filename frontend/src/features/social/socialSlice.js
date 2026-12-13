import { apiThunk } from '../../api/thunk'
import { createSelector, createSlice } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { dataLoaded, clearUserData } from '../../app/actions'

// Appreciations by the current user (id → true) + comments loaded so far (per project, on demand).
const mapComment = ({ user, at, ...c }) => ({ ...c, createdAt: c.createdAt || at })

export const toggleAppreciate = apiThunk('social/toggleAppreciate', async (projectId, { getState }) => {
  // `pending` already flipped the flag, so the new state tells us which call to make
  const nowAppreciated = !!getState().social.appreciated[projectId]
  if (nowAppreciated) await api.post(`/projects/${projectId}/appreciate`)
  else await api.delete(`/projects/${projectId}/appreciate`)
  return { projectId, appreciated: nowAppreciated }
})

export const fetchComments = apiThunk('social/fetchComments', async (projectId) => {
  const { data } = await api.page(`/projects/${projectId}/comments`, { limit: 100 })
  return { projectId, comments: data.map(mapComment) }
})

export const addComment = apiThunk('social/addComment', async ({ projectId, text }) =>
  mapComment(await api.post(`/projects/${projectId}/comments`, { text })),
)

export const deleteComment = apiThunk('social/deleteComment', async (id, { getState }) => {
  const c = getState().social.comments.find((x) => x.id === id)
  await api.delete(`/projects/comments/${id}`)
  return { id, projectId: c?.projectId }
})

const socialSlice = createSlice({
  name: 'social',
  initialState: { appreciated: {}, comments: [], loadedComments: {} },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => {
      state.appreciated = payload.appreciated
      state.comments = []
      state.loadedComments = {}
    })
    b.addCase(clearUserData, (state) => {
      state.appreciated = {}
    })
    b.addCase('projects/fetchBySlug/fulfilled', (state, { payload }) => {
      if (payload.appreciatedByMe) state.appreciated[payload.project.id] = true
    })
    // Optimistic toggle, rolled back if the request fails
    b.addCase(toggleAppreciate.pending, (state, { meta }) => {
      const id = meta.arg
      if (state.appreciated[id]) delete state.appreciated[id]
      else state.appreciated[id] = true
    })
    b.addCase(toggleAppreciate.rejected, (state, { meta }) => {
      const id = meta.arg
      if (state.appreciated[id]) delete state.appreciated[id]
      else state.appreciated[id] = true
    })
    b.addCase(fetchComments.fulfilled, (state, { payload: { projectId, comments } }) => {
      state.comments = [...state.comments.filter((c) => c.projectId !== projectId), ...comments.reverse()]
      state.loadedComments[projectId] = true
    })
    b.addCase(addComment.fulfilled, (state, { payload }) => {
      state.comments.push(payload)
    })
    b.addCase(deleteComment.fulfilled, (state, { payload: { id } }) => {
      state.comments = state.comments.filter((c) => c.id !== id)
    })
  },
})

export const selectAppreciatedMap = (s) => s.social.appreciated
export const selectIsAppreciated = (id) => (s) => !!s.auth.user && !!s.social.appreciated[id]
export const selectAppreciationCount = (project) => (s) =>
  project ? project.baseAppreciations + (s.social.appreciated[project.id] ? 1 : 0) : 0

const selectComments = (s) => s.social.comments
export const selectCommentsByProject = createSelector([selectComments], (comments) => {
  const map = {}
  comments.forEach((c) => (map[c.projectId] = map[c.projectId] || []).push(c))
  return map
})

export default socialSlice.reducer
