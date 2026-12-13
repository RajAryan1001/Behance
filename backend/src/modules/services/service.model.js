import mongoose from '../../config/mongoose.js'
import { PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { FIELD_SLUGS } from '../projects/project.model.js'

const { Schema, Types } = mongoose

// A fixed-scope creative service a freelancer sells (Hire › Creative Services)
const serviceSchema = new Schema(
  {
    ownerId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    field: { type: String, enum: FIELD_SLUGS, required: true },
    price: { type: Number, required: true, min: 1 },
    deliveryDays: { type: Number, required: true, min: 1, max: 365 },
    revisions: { type: Number, default: 2, min: 0, max: 20 },
    cover: { type: String, default: '' },
    images: { type: [String], default: [] },
    description: { type: String, default: '', maxlength: 5000 },
    includes: { type: [String], default: [] },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    ordersCount: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)
serviceSchema.index({ active: 1, field: 1, price: 1 })
serviceSchema.index({ title: 'text', description: 'text' })
serviceSchema.virtual('owner', { ref: 'User', localField: 'ownerId', foreignField: '_id', justOne: true })

export const populateServiceOwner = { path: 'owner', select: PUBLIC_USER_FIELDS }
export const Service = mongoose.model('Service', serviceSchema)

// ---- A client's request to buy a service ----------------------------------------------------------
export const REQUEST_STATUSES = ['Pending', 'Accepted', 'Declined', 'Completed', 'Cancelled']

const serviceRequestSchema = new Schema(
  {
    serviceId: { type: Types.ObjectId, ref: 'Service', required: true },
    requesterId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    ownerId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    message: { type: String, required: true, maxlength: 4000 },
    budget: { type: Number, default: null },
    timeline: { type: String, default: '', maxlength: 80 },
    status: { type: String, enum: REQUEST_STATUSES, default: 'Pending' },
    conversationId: { type: Types.ObjectId, ref: 'Conversation', default: null },
  },
  { timestamps: true },
)
serviceRequestSchema.virtual('at').get(function at() { return this.createdAt })
serviceRequestSchema.virtual('service', { ref: 'Service', localField: 'serviceId', foreignField: '_id', justOne: true })
serviceRequestSchema.virtual('requester', { ref: 'User', localField: 'requesterId', foreignField: '_id', justOne: true })
serviceRequestSchema.virtual('owner', { ref: 'User', localField: 'ownerId', foreignField: '_id', justOne: true })

export const ServiceRequest = mongoose.model('ServiceRequest', serviceRequestSchema)

// ---- Hire inquiry sent from a creator's profile ("Hire" button) ------------------------------------
const inquirySchema = new Schema(
  {
    clientId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    creatorId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    projectType: { type: String, default: '', maxlength: 80 },
    budget: { type: String, default: '', maxlength: 80 },
    timeline: { type: String, default: '', maxlength: 80 },
    message: { type: String, required: true, maxlength: 4000 },
    conversationId: { type: Types.ObjectId, ref: 'Conversation', default: null },
  },
  { timestamps: true },
)
inquirySchema.virtual('at').get(function at() { return this.createdAt })
inquirySchema.virtual('client', { ref: 'User', localField: 'clientId', foreignField: '_id', justOne: true })
inquirySchema.virtual('creator', { ref: 'User', localField: 'creatorId', foreignField: '_id', justOne: true })

export const Inquiry = mongoose.model('Inquiry', inquirySchema)
