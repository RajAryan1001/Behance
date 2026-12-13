import { logger } from '../../config/logger.js'
import { emitToUser } from '../../realtime/socket.js'
import { ApiError } from '../../utils/ApiError.js'
import { pageMeta, sameId } from '../../utils/helpers.js'
import { User } from '../users/user.model.js'
import { Notification, populateNotification } from './notification.model.js'

// Which user setting silences which notification type
const SETTING_FOR = { follow: 'notifyOnFollow', appreciate: 'notifyOnAppreciate', comment: 'notifyOnComment', message: 'notifyOnMessage' }

/**
 * Create a notification and push it over the socket. Never throws — a failed notification must
 * not break the action that triggered it. Self-notifications (actor === recipient) are skipped.
 */
export async function notify({ userId, type, actorId = null, projectId = null, jobId = null, auctionId = null, text = '', link = '' }) {
  try {
    if (!userId || (actorId && sameId(actorId, userId))) return null
    const setting = SETTING_FOR[type]
    if (setting) {
      const recipient = await User.findById(userId).select('settings')
      if (recipient?.settings?.[setting] === false) return null
    }
    const n = await Notification.create({ recipientId: userId, type, actorId, projectId, jobId, auctionId, text, link })
    await n.populate(populateNotification)
    emitToUser(userId, 'notification:new', n.toJSON())
    return n
  } catch (e) {
    logger.warn(`notify failed: ${e.message}`)
    return null
  }
}

export async function list(userId, { page, limit, skip }, { unread } = {}) {
  const filter = { recipientId: userId, ...(unread ? { read: false } : {}) }
  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate(populateNotification),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipientId: userId, read: false }),
  ])
  return { items, meta: { ...pageMeta({ page, limit }, total), unreadCount } }
}

export const unreadCount = (userId) => Notification.countDocuments({ recipientId: userId, read: false })

async function own(userId, id) {
  const n = await Notification.findOne({ _id: id, recipientId: userId })
  if (!n) throw ApiError.notFound('Notification not found')
  return n
}

export async function setRead(userId, id, read) {
  const n = await own(userId, id)
  n.read = read === undefined ? !n.read : read
  await n.save()
  return n
}

export const markAllRead = (userId) => Notification.updateMany({ recipientId: userId, read: false }, { read: true })

export async function remove(userId, id) {
  const n = await own(userId, id)
  await n.deleteOne()
}

export const clear = (userId) => Notification.deleteMany({ recipientId: userId })
