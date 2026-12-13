import { apiThunk } from '../../api/thunk'
import { createSelector, createSlice } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { dataLoaded } from '../../app/actions'
import { ME_ID } from '../auth/authSlice'

export const mapBoard = ({ owner, previews, projects, isMine, projectsCount, ...b }) => ({ ...b, projectIds: b.projectIds || [] })

const upsert = (state, board) => {
  const i = state.boards.findIndex((x) => x.id === board.id)
  if (i >= 0) state.boards[i] = board
  else state.boards.unshift(board)
}

export const createMoodboard = apiThunk('moodboards/create', async ({ name, description = '', isPrivate = false, projectId }) =>
  mapBoard(await api.post('/moodboards', { name, description, isPrivate, ...(projectId ? { projectId } : {}) })),
)

export const renameMoodboard = apiThunk('moodboards/rename', async ({ id, name, description }) =>
  mapBoard(await api.patch(`/moodboards/${id}`, { ...(name !== undefined && { name }), ...(description !== undefined && { description }) })),
)

export const setMoodboardPrivacy = apiThunk('moodboards/privacy', async ({ id, isPrivate }) => mapBoard(await api.patch(`/moodboards/${id}`, { isPrivate })))

export const deleteMoodboard = apiThunk('moodboards/delete', async (id) => {
  await api.delete(`/moodboards/${id}`)
  return id
})

export const toggleProjectInMoodboard = apiThunk('moodboards/toggleProject', async ({ boardId, projectId }) => {
  const { board } = await api.post(`/moodboards/${boardId}/projects`, { projectId })
  return mapBoard(board)
})

export const removeProjectFromMoodboard = apiThunk('moodboards/removeProject', async ({ boardId, projectId }) =>
  mapBoard(await api.delete(`/moodboards/${boardId}/projects/${projectId}`)),
)

const flipProject = (state, { boardId, projectId }) => {
  const b = state.boards.find((x) => x.id === boardId)
  if (!b) return
  const i = b.projectIds.indexOf(projectId)
  if (i >= 0) b.projectIds.splice(i, 1)
  else b.projectIds.unshift(projectId)
}

const moodboardsSlice = createSlice({
  name: 'moodboards',
  initialState: { boards: [] },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => {
      state.boards = payload.moodboards
    })
    b.addCase(createMoodboard.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(renameMoodboard.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(setMoodboardPrivacy.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(removeProjectFromMoodboard.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(deleteMoodboard.fulfilled, (state, { payload: id }) => {
      state.boards = state.boards.filter((x) => x.id !== id)
    })
    // Optimistic save/unsave; the server's copy wins when it answers
    b.addCase(toggleProjectInMoodboard.pending, (state, { meta }) => flipProject(state, meta.arg))
    b.addCase(toggleProjectInMoodboard.rejected, (state, { meta }) => flipProject(state, meta.arg))
    b.addCase(toggleProjectInMoodboard.fulfilled, (state, { payload }) => upsert(state, payload))
  },
})

const selectBoards = (s) => s.moodboards.boards
export const selectMyMoodboards = createSelector([selectBoards], (boards) => boards.filter((b) => b.ownerId === ME_ID))
export const selectMoodboardById = (id) => (s) => s.moodboards.boards.find((b) => b.id === id)
export const selectMoodboardsByOwner = (ownerId) => (s) => s.moodboards.boards.filter((b) => b.ownerId === ownerId)
export const selectIsSaved = (projectId) => (s) =>
  !!s.auth.user && s.moodboards.boards.some((b) => b.ownerId === ME_ID && b.projectIds.includes(projectId))

export default moodboardsSlice.reducer
