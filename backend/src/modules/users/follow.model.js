import mongoose from '../../config/mongoose.js'

const { Schema, Types } = mongoose

// followerId follows followeeId
const followSchema = new Schema(
  {
    followerId: { type: Types.ObjectId, ref: 'User', required: true },
    followeeId: { type: Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
)

followSchema.index({ followerId: 1, followeeId: 1 }, { unique: true })
followSchema.index({ followeeId: 1, createdAt: -1 })

export const Follow = mongoose.model('Follow', followSchema)
