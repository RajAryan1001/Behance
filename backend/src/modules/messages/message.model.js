import mongoose from '../../config/mongoose.js'

const { Schema, Types } = mongoose

// One-to-one conversation. `unread` maps userId → unread count; `hiddenFor` = users who deleted it
// from their inbox (it reappears for them when a new message arrives).
const conversationSchema = new Schema(
  {
    participantIds: {
      type: [{ type: Types.ObjectId, ref: 'User' }],
      validate: [(v) => v.length === 2, 'A conversation has exactly two participants'],
    },
    // Sorted "a:b" key so the same pair can never get two conversations
    pairKey: { type: String, required: true, unique: true },
    lastMessage: {
      text: { type: String, default: '' },
      senderId: { type: Types.ObjectId, ref: 'User', default: null },
      at: { type: Date, default: null },
    },
    unread: { type: Map, of: Number, default: () => new Map() },
    hiddenFor: [{ type: Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true },
)
conversationSchema.index({ participantIds: 1, updatedAt: -1 })

export const pairKeyOf = (a, b) => [String(a), String(b)].sort().join(':')

export const Conversation = mongoose.model('Conversation', conversationSchema)

const messageSchema = new Schema(
  {
    conversationId: { type: Types.ObjectId, ref: 'Conversation', required: true },
    senderId: { type: Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 5000 },
    readAt: { type: Date, default: null },
  },
  { timestamps: true },
)
messageSchema.index({ conversationId: 1, createdAt: -1 })
// Frontend naming: { from, at }
messageSchema.virtual('from').get(function from() { return this.senderId })
messageSchema.virtual('at').get(function at() { return this.createdAt })

export const Message = mongoose.model('Message', messageSchema)
