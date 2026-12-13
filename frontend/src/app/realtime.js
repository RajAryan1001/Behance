// Socket.IO connection for the signed-in user: new notifications and messages arrive instantly,
// typing indicators, and live bids on the auction being viewed.
import { io } from 'socket.io-client'
import { SOCKET_URL, getAccessToken, refreshSession, serverId, toClient } from '../api/client'
import { notificationReceived } from '../features/notifications/notificationsSlice'
import { fetchConversations, messageReceived, typingChanged } from '../features/messages/messagesSlice'
import { fetchAuction } from '../features/auctions/auctionsSlice'

let socket = null
const watching = new Set()

export function connectRealtime(dispatch) {
  if (socket || !getAccessToken()) return
  socket = io(SOCKET_URL, { path: '/socket.io',
    auth: (cb) => cb({ token: getAccessToken() }), // read fresh on every (re)connect
    transports: ['websocket', 'polling'],
  })

  socket.on('connect', () => watching.forEach((id) => socket.emit('auction:watch', id)))
  socket.on('connect_error', async (err) => {
    // Access token expired while disconnected: refresh, the next retry picks up the new token
    if (err.message === 'unauthorized') await refreshSession().catch(() => {})
  })

  socket.on('notification:new', (n) => dispatch(notificationReceived(toClient(n))))
  socket.on('message:new', (payload) =>
    dispatch((d, getState) => {
      const data = toClient(payload)
      const known = getState().messages.conversations.some((c) => c.id === data.conversationId)
      if (known) d(messageReceived(data))
      else d(fetchConversations()) // a brand-new thread started by someone else
    }),
  )
  socket.on('typing', ({ conversationId, typing }) => dispatch(typingChanged({ conversationId, typing })))
  socket.on('auction:bid', ({ auctionId }) => dispatch(fetchAuction(auctionId)))
}

export function disconnectRealtime() {
  socket?.disconnect()
  socket = null
}

/** Live bids for an auction page: call on mount, call the returned function on unmount. */
export function watchAuction(id) {
  watching.add(id)
  socket?.emit('auction:watch', id)
  return () => {
    watching.delete(id)
    socket?.emit('auction:unwatch', id)
  }
}

/** Tell the other participant I'm typing. */
export function sendTyping(conversationId, toUserId, typing) {
  socket?.emit('typing', { conversationId, toUserId: serverId(toUserId), typing })
}
