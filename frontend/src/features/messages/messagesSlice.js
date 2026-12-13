import { apiThunk } from '../../api/thunk'
import { createSlice } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { dataLoaded, clearUserData } from '../../app/actions'
import { ME_ID } from '../auth/authSlice'

// Store shape (unchanged for the UI): conversations = [{ id, participantId, messages: [...], unread, loaded }]
const mapMessage = (m) => ({ id: m.id, from: m.from ?? m.senderId, text: m.text, at: m.at ?? m.createdAt })

export const mapConversation = (c) => ({
  id: c.id,
  participantId: c.participantId,
  unread: c.unread || 0,
  // The inbox endpoint only returns the last message; the full thread loads when opened
  messages: c.lastMessage ? [{ id: `last-${c.id}`, from: c.lastMessage.from, text: c.lastMessage.text, at: c.lastMessage.at }] : [],
  loaded: false,
})

export const fetchConversations = apiThunk('messages/fetchConversations', async () => (await api.get('/conversations')).map(mapConversation))

export const fetchMessages = apiThunk('messages/fetchMessages', async (conversationId) => {
  const { messages } = await api.get(`/conversations/${conversationId}/messages`, { limit: 100 })
  return { conversationId, messages: messages.map(mapMessage) }
})

export const sendMessage = apiThunk('messages/send', async ({ conversationId, text }) => ({
  conversationId,
  message: mapMessage(await api.post(`/conversations/${conversationId}/messages`, { text })),
}))

/** Find-or-create the conversation with `participantId` (optionally sending `text`). Resolves to its id. */
export const startConversation = apiThunk('messages/start', async ({ participantId, text }) => {
  const conv = mapConversation(await api.post('/conversations', { participantId, ...(text ? { text } : {}) }))
  const { messages } = await api.get(`/conversations/${conv.id}/messages`, { limit: 100 })
  return { ...conv, messages: messages.map(mapMessage), loaded: true }
})

export const markConversationRead = apiThunk('messages/markRead', async (id) => {
  await api.patch(`/conversations/${id}/read`)
  return id
})

export const deleteConversation = apiThunk('messages/delete', async (id) => {
  await api.delete(`/conversations/${id}`)
  return id
})

const toTop = (state, c) => {
  state.conversations = [c, ...state.conversations.filter((x) => x.id !== c.id)]
}

const messagesSlice = createSlice({
  name: 'messages',
  initialState: { conversations: [], typing: {} },
  reducers: {
    /** Realtime: a message in one of my conversations (sent by me on another tab, or by them). */
    messageReceived(state, { payload: { conversationId, message } }) {
      const m = mapMessage(message)
      const c = state.conversations.find((x) => x.id === conversationId)
      if (!c) return // unknown thread: the realtime layer refetches the inbox
      if (c.messages.some((x) => x.id === m.id)) return
      c.messages = c.messages.filter((x) => !String(x.id).startsWith('last-'))
      c.messages.push(m)
      if (m.from !== ME_ID) c.unread += 1
      delete state.typing[conversationId]
      toTop(state, c)
    },
    typingChanged(state, { payload: { conversationId, typing } }) {
      if (typing) state.typing[conversationId] = true
      else delete state.typing[conversationId]
    },
  },
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => {
      state.conversations = payload.conversations
      state.typing = {}
    })
    b.addCase(clearUserData, (state) => {
      state.conversations = []
      state.typing = {}
    })
    b.addCase(fetchConversations.fulfilled, (state, { payload }) => {
      // keep already-loaded threads
      state.conversations = payload.map((c) => {
        const old = state.conversations.find((x) => x.id === c.id)
        return old?.loaded ? { ...old, unread: c.unread } : c
      })
    })
    b.addCase(fetchMessages.fulfilled, (state, { payload: { conversationId, messages } }) => {
      const c = state.conversations.find((x) => x.id === conversationId)
      if (c) Object.assign(c, { messages, loaded: true })
    })
    b.addCase(sendMessage.fulfilled, (state, { payload: { conversationId, message } }) => {
      const c = state.conversations.find((x) => x.id === conversationId)
      if (!c || c.messages.some((x) => x.id === message.id)) return
      c.messages = c.messages.filter((x) => !String(x.id).startsWith('last-'))
      c.messages.push(message)
      toTop(state, c)
    })
    b.addCase(startConversation.fulfilled, (state, { payload }) => toTop(state, payload))
    b.addCase(markConversationRead.pending, (state, { meta }) => {
      const c = state.conversations.find((x) => x.id === meta.arg)
      if (c) c.unread = 0
    })
    b.addCase(deleteConversation.fulfilled, (state, { payload: id }) => {
      state.conversations = state.conversations.filter((c) => c.id !== id)
    })
  },
})

export const { messageReceived, typingChanged } = messagesSlice.actions
export const selectConversations = (s) => s.messages.conversations
export const selectUnreadMessages = (s) => s.messages.conversations.reduce((n, c) => n + (c.unread || 0), 0)
export default messagesSlice.reducer
