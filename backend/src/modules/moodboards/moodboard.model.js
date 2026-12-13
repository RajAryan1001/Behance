import mongoose from '../../config/mongoose.js'
import { PUBLIC_USER_FIELDS } from '../users/user.model.js'

const { Schema, Types } = mongoose

const moodboardSchema = new Schema(
  {
    ownerId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, default: '', maxlength: 500 },
    isPrivate: { type: Boolean, default: false },
    // Newest first, like the frontend
    projectIds: [{ type: Types.ObjectId, ref: 'Project' }],
  },
  { timestamps: true },
)

moodboardSchema.index({ isPrivate: 1, updatedAt: -1 })
moodboardSchema.index({ projectIds: 1 })
moodboardSchema.virtual('owner', { ref: 'User', localField: 'ownerId', foreignField: '_id', justOne: true })
moodboardSchema.virtual('projectsCount').get(function count() { return this.projectIds?.length ?? 0 })

export const populateMoodboardOwner = { path: 'owner', select: PUBLIC_USER_FIELDS }

export const Moodboard = mongoose.model('Moodboard', moodboardSchema)
