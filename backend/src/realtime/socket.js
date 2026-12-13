// Socket.IO: every signed-in client joins the room `user:<id>`; services push events there.
// Events emitted: notification:new, message:new, conversation:read, typing, auction:bid
import { Server } from 'socket.io'
import { clientOrigins } from '../config/env.js'
import { logger } from '../config/logger.js'
import { verifyAccessToken } from '../utils/jwt.js'

let io = null

export function initRealtime(httpServer) {
  io = new Server(httpServer, { cors: { origin: clientOrigins, credentials: true } })

  // Handshake auth: io(URL, { auth: { token: accessToken } })
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.replace(/^Bearer /, '')
      if (!token) return next(new Error('unauthorized'))
      socket.userId = verifyAccessToken(token).sub
      next()
    } catch {
      next(new Error('unauthorized'))
    }
  })

  io.on('connection', (socket) => {
    socket.join(`user:${socket.userId}`)
    // Typing indicator relay: { conversationId, toUserId, typing }
    socket.on('typing', ({ conversationId, toUserId, typing } = {}) => {
      if (conversationId && toUserId) io.to(`user:${toUserId}`).emit('typing', { conversationId, fromUserId: socket.userId, typing: !!typing })
    })
    // Live auction rooms: everyone watching a lot gets new bids instantly
    socket.on('auction:watch', (auctionId) => auctionId && socket.join(`auction:${auctionId}`))
    socket.on('auction:unwatch', (auctionId) => auctionId && socket.leave(`auction:${auctionId}`))
  })

  logger.info('Realtime (Socket.IO) ready')
  return io
}

export const emitToUser = (userId, event, payload) => {
  if (io && userId) io.to(`user:${String(userId)}`).emit(event, payload)
}

export const emitToRoom = (room, event, payload) => {
  if (io) io.to(room).emit(event, payload)
}
