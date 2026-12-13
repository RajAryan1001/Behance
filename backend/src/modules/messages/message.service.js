import { ApiError } from '../../utils/ApiError.js'
import { sameId } from '../../utils/helpers.js'
import { emitToUser } from '../../realtime/socket.js'
import { User, PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { notify } from '../notifications/notification.service.js'
import { Conversation, Message, pairKeyOf } from './message.model.js'

const otherOf = (conv, me) => conv.participantIds.find((id) => !sameId(id, me))

async function view(conv, me, usersById) {
  const otherId = otherOf(conv, me)
  const participant = usersById?.get(String(otherId)) || (await User.findById(otherId).select(PUBLIC_USER_FIELDS))
  return {
    id: String(conv._id),
    participantId: String(otherId),
    participant,
    lastMessage: conv.lastMessage?.at ? { text: conv.lastMessage.text, from: String(conv.lastMessage.senderId), at: conv.lastMessage.at } : null,
    unread: conv.unread?.get(String(me)) || 0,
    updatedAt: conv.updatedAt,
  }
}

export async function list(me) {
  const convs = await Conversation.find({ participantIds: me, hiddenFor: { $ne: me } }).sort({ updatedAt: -1 }).limit(200)
  const otherIds = convs.map((c) => otherOf(c, me))
  const users = new Map((await User.find({ _id: { $in: otherIds } }).select(PUBLIC_USER_FIELDS)).map((u) => [String(u._id), u]))
  return Promise.all(convs.map((c) => view(c, me, users)))
}

export async function unreadTotal(me) {
  const convs = await Conversation.find({ participantIds: me, hiddenFor: { $ne: me } }).select('unread').lean()
  return convs.reduce((n, c) => n + (c.unread?.[String(me)] || 0), 0)
}

async function member(convId, me) {
  const conv = await Conversation.findOne({ _id: convId, participantIds: me })
  if (!conv) throw ApiError.notFound('Conversation not found')
  return conv
}

/** Core send used by the inbox, hire inquiries and service requests. */
export async function sendTo(conv, sender, text) {
  const recipientId = otherOf(conv, sender._id)
  const msg = await Message.create({ conversationId: conv._id, senderId: sender._id, text })
  conv.lastMessage = { text: text.slice(0, 300), senderId: sender._id, at: msg.createdAt }
  conv.unread.set(String(recipientId), (conv.unread.get(String(recipientId)) || 0) + 1)
  conv.hiddenFor = [] // a new message brings the thread back for both people
  await conv.save()

  const payload = { conversationId: String(conv._id), message: msg.toJSON() }
  emitToUser(recipientId, 'message:new', payload)
  emitToUser(sender._id, 'message:new', payload)
  await notify({ userId: recipientId, type: 'message', actorId: sender._id, text: text.slice(0, 140), link: `/messages/${conv._id}` })
  return msg
}

/** Find or create the 1:1 conversation with `participantId`, optionally sending a first message. */
export async function start(sender, participantId, text) {
  if (sameId(sender._id, participantId)) throw ApiError.badRequest('You can’t message yourself')
  const other = await User.findOne({ _id: participantId, deletedAt: null }).select('_id')
  if (!other) throw ApiError.notFound('Creator not found')
  const pairKey = pairKeyOf(sender._id, participantId)
  const conv = await Conversation.findOneAndUpdate(
    { pairKey },
    { $setOnInsert: { pairKey, participantIds: [sender._id, participantId] } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  if (conv.hiddenFor.some((id) => sameId(id, sender._id))) {
    conv.hiddenFor.pull(sender._id)
    await conv.save()
  }
  if (text) await sendTo(conv, sender, text)
  return view(conv, sender._id)
}

export async function send(convId, sender, text) {
  const conv = await member(convId, sender._id)
  return sendTo(conv, sender, text)
}

/** Messages, newest page first; pass ?before=<ISO date> to load older ones. Returned oldest → newest. */
export async function messages(convId, me, { before, limit = 50 }) {
  const conv = await member(convId, me)
  const filter = { conversationId: conv._id, ...(before ? { createdAt: { $lt: new Date(before) } } : {}) }
  const items = await Message.find(filter).sort({ createdAt: -1 }).limit(Math.min(100, limit))
  return { conversation: await view(conv, me), messages: items.reverse(), hasMore: items.length === Math.min(100, limit) }
}

export async function markRead(convId, me) {
  const conv = await member(convId, me)
  conv.unread.set(String(me), 0)
  await conv.save()
  await Message.updateMany({ conversationId: conv._id, senderId: { $ne: me }, readAt: null }, { readAt: new Date() })
  emitToUser(otherOf(conv, me), 'conversation:read', { conversationId: String(conv._id), by: String(me) })
  return { unread: 0 }
}

/** Removes the thread from *my* inbox only. */
export async function hide(convId, me) {
  const conv = await member(convId, me)
  conv.unread.set(String(me), 0)
  if (!conv.hiddenFor.some((id) => sameId(id, me))) conv.hiddenFor.push(me)
  await conv.save()
}
