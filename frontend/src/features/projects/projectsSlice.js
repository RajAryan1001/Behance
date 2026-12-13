import { apiThunk } from '../../api/thunk'
import { createSelector, createSlice } from '@reduxjs/toolkit'
import { api, ensureUploaded } from '../../api/client'
import { dataLoaded, clearUserData } from '../../app/actions'

/**
 * API project → store shape. The UI computes "appreciations = baseAppreciations + (I liked it ? 1 : 0)",
 * so the base excludes my own appreciation (kept in social.appreciated).
 */
export const mapProject = (p) => {
  const { owner, coOwners, moreByOwner, appreciatedByMe, savedByMe, appreciations = 0, ...rest } = p
  return { ...rest, coOwnerIds: rest.coOwnerIds || [], baseAppreciations: Math.max(0, appreciations - (appreciatedByMe ? 1 : 0)) }
}

const upsert = (state, project) => {
  const i = state.items.findIndex((x) => x.id === project.id)
  if (i >= 0) state.items[i] = project
  else state.items.unshift(project)
}

/** Upload any picked (data:) images, then send the project. */
async function withUploadedImages(data) {
  const body = { ...data }
  if (body.images) {
    const urls = await ensureUploaded(body.images.map((i) => i.url))
    const coverIndex = body.cover ? body.images.findIndex((i) => i.url === body.cover) : -1
    body.images = body.images.map((img, k) => ({ url: urls[k], caption: img.caption || '' }))
    body.cover = coverIndex >= 0 ? urls[coverIndex] : await ensureUploaded(body.cover || urls[0] || '')
  } else if (body.cover) {
    body.cover = await ensureUploaded(body.cover)
  }
  return body
}

// Same action names the components already dispatch — now backed by the API.
export const createProject = apiThunk('projects/create', async (data) => mapProject(await api.post('/projects', await withUploadedImages(data))))

export const updateProject = apiThunk('projects/update', async ({ id, changes }) =>
  mapProject(await api.patch(`/projects/${id}`, await withUploadedImages(changes))),
)

export const deleteProject = apiThunk('projects/delete', async (id) => {
  await api.delete(`/projects/${id}`)
  return id
})

/** Counts one view per viewer per day on the server; the local flag avoids repeat calls. */
export const registerView = apiThunk(
  'projects/registerView',
  async (id, { getState }) => {
    const p = getState().projects.items.find((x) => x.id === id)
    const { views } = await api.post(`/projects/slug/${encodeURIComponent(p.slug)}/view`)
    return { id, views }
  },
  { condition: (id, { getState }) => !getState().projects.viewed[id] && !!getState().projects.items.find((x) => x.id === id) },
)

/** Load one project by slug (e.g. a deep link to a private draft of mine or a project not in the list yet). */
export const fetchProjectBySlug = apiThunk('projects/fetchBySlug', async (slug) => {
  const p = await api.get(`/projects/slug/${encodeURIComponent(slug)}`)
  return { project: mapProject(p), appreciatedByMe: !!p.appreciatedByMe }
})

const projectsSlice = createSlice({
  name: 'projects',
  initialState: { items: [], viewed: {} },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => {
      state.items = payload.projects
    })
    b.addCase(clearUserData, (state) => {
      state.viewed = {}
    })
    b.addCase(createProject.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(updateProject.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(fetchProjectBySlug.fulfilled, (state, { payload }) => upsert(state, payload.project))
    b.addCase(deleteProject.fulfilled, (state, { payload: id }) => {
      state.items = state.items.filter((p) => p.id !== id)
    })
    b.addCase(registerView.pending, (state, { meta }) => {
      state.viewed[meta.arg] = true
    })
    b.addCase(registerView.fulfilled, (state, { payload: { id, views } }) => {
      const p = state.items.find((x) => x.id === id)
      if (p && views != null) p.views = views
    })
    // Keep the comment counter in step with the comments thread
    b.addMatcher(
      (a) => a.type === 'social/addComment/fulfilled' || a.type === 'social/deleteComment/fulfilled',
      (state, { type, payload }) => {
        const p = state.items.find((x) => x.id === payload.projectId)
        if (p) p.commentsCount = Math.max(0, (p.commentsCount || 0) + (type.startsWith('social/add') ? 1 : -1))
      },
    )
  },
})

export const selectAllProjects = (s) => s.projects.items
export const selectPublishedProjects = createSelector([selectAllProjects], (items) =>
  items.filter((p) => p.status === 'published' && p.visibility !== 'private'),
)
export const selectProjectBySlug = (slug) => (s) => s.projects.items.find((p) => p.slug === slug)
export const selectProjectById = (id) => (s) => s.projects.items.find((p) => p.id === id)
export const selectProjectsByOwner = (ownerId) => (s) => s.projects.items.filter((p) => p.ownerId === ownerId)

export default projectsSlice.reducer
