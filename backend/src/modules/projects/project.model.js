import mongoose from '../../config/mongoose.js'
import { PUBLIC_USER_FIELDS } from '../users/user.model.js'

const { Schema, Types } = mongoose

export const FIELD_SLUGS = [
  'graphic-design', 'ui-ux', 'illustration', 'photography', 'branding', 'animation', 'motion-graphics',
  '3d-art', 'architecture', 'product-design', 'fashion', 'advertising', 'web-design',
]

const imageSchema = new Schema({ url: { type: String, required: true }, caption: { type: String, default: '', maxlength: 300 } })

const projectSchema = new Schema(
  {
    ownerId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    coOwnerIds: [{ type: Types.ObjectId, ref: 'User' }],
    title: { type: String, required: true, trim: true, maxlength: 120 },
    slug: { type: String, required: true, unique: true },
    field: { type: String, enum: FIELD_SLUGS, required: true },
    tags: { type: [String], default: [] },
    tools: { type: [String], default: [] },
    cover: { type: String, default: '' },
    images: { type: [imageSchema], default: [] },
    description: { type: String, default: '', maxlength: 5000 },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    visibility: { type: String, enum: ['public', 'private'], default: 'public' },
    matureContent: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    bestOf: { type: Boolean, default: false },
    appreciations: { type: Number, default: 0, min: 0 },
    views: { type: Number, default: 0, min: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },
    publishedAt: { type: Date, default: null },
  },
  { timestamps: true },
)

projectSchema.index({ status: 1, visibility: 1, publishedAt: -1 })
projectSchema.index({ status: 1, field: 1, publishedAt: -1 })
projectSchema.index({ status: 1, appreciations: -1 })
projectSchema.index({ status: 1, views: -1 })
projectSchema.index({ coOwnerIds: 1 })
projectSchema.index({ title: 'text', tags: 'text', description: 'text' })

projectSchema.virtual('owner', { ref: 'User', localField: 'ownerId', foreignField: '_id', justOne: true })
projectSchema.virtual('coOwners', { ref: 'User', localField: 'coOwnerIds', foreignField: '_id' })

export const populateOwner = { path: 'owner', select: PUBLIC_USER_FIELDS }
export const populateOwners = [populateOwner, { path: 'coOwners', select: PUBLIC_USER_FIELDS }]

/** Shown to everyone: published and public. */
export const PUBLIC_FILTER = { status: 'published', visibility: 'public' }

export const Project = mongoose.model('Project', projectSchema)

// ---- Appreciations (likes): one per user per project ------------------------------------------
const appreciationSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true },
    projectId: { type: Types.ObjectId, ref: 'Project', required: true },
  },
  { timestamps: true },
)
appreciationSchema.index({ userId: 1, projectId: 1 }, { unique: true })
appreciationSchema.index({ userId: 1, createdAt: -1 })
export const Appreciation = mongoose.model('Appreciation', appreciationSchema)

// ---- Comments --------------------------------------------------------------------------------
const commentSchema = new Schema(
  {
    projectId: { type: Types.ObjectId, ref: 'Project', required: true },
    userId: { type: Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
)
commentSchema.index({ projectId: 1, createdAt: -1 })
commentSchema.virtual('user', { ref: 'User', localField: 'userId', foreignField: '_id', justOne: true })
commentSchema.virtual('at').get(function at() { return this.createdAt })
export const Comment = mongoose.model('Comment', commentSchema)

// ---- Views: one counted view per viewer per project per day ------------------------------------
const projectViewSchema = new Schema({
  projectId: { type: Types.ObjectId, required: true },
  viewerKey: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 },
})
projectViewSchema.index({ projectId: 1, viewerKey: 1 }, { unique: true })
export const ProjectView = mongoose.model('ProjectView', projectViewSchema)
