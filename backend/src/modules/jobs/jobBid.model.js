import mongoose from '../../config/mongoose.js'

const { Schema, Types } = mongoose

// Freelance job bidding is a reverse auction: freelancers name price + delivery days, the client
// accepts one. When accepted, the fee split is frozen on the bid (the freelancer's Pro status at
// that moment decides the rate), so later Pro changes never rewrite history.
const jobBidSchema = new Schema(
  {
    jobId: { type: Types.ObjectId, ref: 'Job', required: true },
    bidderId: { type: Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 1 },
    days: { type: Number, required: true, min: 1, max: 180 },
    note: { type: String, default: '', maxlength: 2000 },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
    decidedAt: { type: Date, default: null },
    settlement: {
      rate: Number,
      fee: Number,
      payout: Number,
    },
  },
  { timestamps: true },
)

// One live (pending) bid per freelancer per job
jobBidSchema.index({ jobId: 1, bidderId: 1 }, { unique: true, partialFilterExpression: { status: 'pending' } })
jobBidSchema.index({ bidderId: 1, createdAt: -1 })
jobBidSchema.index({ jobId: 1, amount: 1 })
jobBidSchema.virtual('at').get(function at() { return this.createdAt })
jobBidSchema.virtual('bidder', { ref: 'User', localField: 'bidderId', foreignField: '_id', justOne: true })
jobBidSchema.virtual('job', { ref: 'Job', localField: 'jobId', foreignField: '_id', justOne: true })

export const JobBid = mongoose.model('JobBid', jobBidSchema)
