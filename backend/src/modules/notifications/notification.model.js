import mongoose from '../../config/mongoose.js'
import { PUBLIC_USER_FIELDS } from '../users/user.model.js'

const { Schema, Types } = mongoose

export const NOTIFICATION_TYPES = [
  'appreciate', 'follow', 'comment', 'featured', 'message', 'job', 'application', 'application_status',
  'bid', 'bid_accepted', 'bid_declined', 'outbid', 'auction_won', 'auction_sold', 'auction_unsold',
  'service_request', 'service_request_status', 'inquiry', 'published', 'custom',
]

const notificationSchema = new Schema(
  {
    recipientId: { type: Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    actorId: { type: Types.ObjectId, ref: 'User', default: null },
    projectId: { type: Types.ObjectId, ref: 'Project', default: null },
    jobId: { type: Types.ObjectId, ref: 'Job', default: null },
    auctionId: { type: Types.ObjectId, ref: 'Auction', default: null },
    text: { type: String, default: '' },
    link: { type: String, default: '' },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
)

notificationSchema.index({ recipientId: 1, createdAt: -1 })
notificationSchema.index({ recipientId: 1, read: 1 })

// Frontend uses `at` for the timestamp
notificationSchema.virtual('at').get(function at() { return this.createdAt })
notificationSchema.virtual('actor', { ref: 'User', localField: 'actorId', foreignField: '_id', justOne: true })
notificationSchema.virtual('project', { ref: 'Project', localField: 'projectId', foreignField: '_id', justOne: true })

export const populateNotification = [
  { path: 'actor', select: PUBLIC_USER_FIELDS },
  { path: 'project', select: 'title slug cover' },
]

export const Notification = mongoose.model('Notification', notificationSchema)
