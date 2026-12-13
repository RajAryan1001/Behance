import { apiThunk } from '../../api/thunk'
import { createSlice } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { dataLoaded, clearUserData } from '../../app/actions'
import { uid } from '../../utils/format'

// Server notifications keep the UI's shape: { id, type, actorId, projectId, jobId, text, link, at, read }
export const mapNotification = ({ actor, project, createdAt, updatedAt, recipientId, ...n }) => ({ ...n, at: n.at || createdAt })

export const markRead = apiThunk('notifications/markRead', async (id) => api.patch(`/notifications/${id}/read`, { read: true }))
export const toggleRead = apiThunk('notifications/toggleRead', async (id) => api.patch(`/notifications/${id}/read`, {}))
export const markAllRead = apiThunk('notifications/markAllRead', async () => api.patch('/notifications/read-all'))
export const removeNotification = apiThunk('notifications/remove', async (id) => {
  await api.delete(`/notifications/${id}`)
  return id
})
export const clearNotifications = apiThunk('notifications/clear', async () => api.delete('/notifications'))

const find = (state, id) => state.items.find((x) => x.id === id)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { items: [] },
  reducers: {
    /** Local-only notice (not stored on the server). */
    addNotification: {
      reducer(state, { payload }) {
        state.items.unshift(payload)
      },
      prepare(data) {
        return { payload: { id: uid('n'), at: new Date().toISOString(), read: false, ...data } }
      },
    },
    /** Realtime push from the server. */
    notificationReceived(state, { payload }) {
      const n = mapNotification(payload)
      if (!find(state, n.id)) state.items.unshift(n)
    },
  },
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => {
      state.items = payload.notifications
    })
    b.addCase(clearUserData, (state) => {
      state.items = []
    })
    // Optimistic updates
    b.addCase(markRead.pending, (state, { meta }) => {
      const n = find(state, meta.arg)
      if (n) n.read = true
    })
    b.addCase(toggleRead.pending, (state, { meta }) => {
      const n = find(state, meta.arg)
      if (n) n.read = !n.read
    })
    b.addCase(toggleRead.rejected, (state, { meta }) => {
      const n = find(state, meta.arg)
      if (n) n.read = !n.read
    })
    b.addCase(markAllRead.pending, (state) => {
      state.items.forEach((n) => (n.read = true))
    })
    b.addCase(removeNotification.pending, (state, { meta }) => {
      state.items = state.items.filter((n) => n.id !== meta.arg)
    })
    b.addCase(clearNotifications.pending, (state) => {
      state.items = []
    })
  },
})

export const { addNotification, notificationReceived } = notificationsSlice.actions
export const selectNotifications = (s) => s.notifications.items
export const selectUnreadCount = (s) => s.notifications.items.filter((n) => !n.read).length
export default notificationsSlice.reducer
