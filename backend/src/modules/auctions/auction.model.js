import mongoose from '../../config/mongoose.js'
import { PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { auctionStatus, minNextBid, topBid } from '../../utils/marketplace.js'

const { Schema, Types } = mongoose

const bidSchema = new Schema(
  {
    bidderId: { type: Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true, min: 1 },
    at: { type: Date, default: Date.now },
  },
  { _id: true },
)

// Artwork auction: highest bid at `endsAt` wins. Status is always derived from time + bids;
// `settlement` is written once by the settlement sweep (winner, fee split frozen at that moment).
const auctionSchema = new Schema(
  {
    sellerId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
    projectId: { type: Types.ObjectId, ref: 'Project', default: null },
    projectSlug: { type: String, default: null },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    image: { type: String, required: true },
    description: { type: String, default: '', maxlength: 3000 },
    startingBid: { type: Number, required: true, min: 1 },
    increment: { type: Number, required: true, min: 1 },
    endsAt: { type: Date, required: true, index: true },
    cancelled: { type: Boolean, default: false },
    bids: { type: [bidSchema], default: [] },
    settledAt: { type: Date, default: null },
    settlement: {
      outcome: { type: String, enum: ['sold', 'unsold', null], default: null },
      winnerId: { type: Types.ObjectId, ref: 'User', default: null },
      amount: Number,
      rate: Number,
      fee: Number,
      payout: Number,
    },
  },
  { timestamps: true, optimisticConcurrency: true },
)

auctionSchema.index({ cancelled: 1, endsAt: 1 })
auctionSchema.index({ 'bids.bidderId': 1 })
auctionSchema.index({ settledAt: 1, endsAt: 1 })

auctionSchema.virtual('status').get(function status() { return auctionStatus(this) })
auctionSchema.virtual('currentPrice').get(function price() { return topBid(this)?.amount ?? null })
auctionSchema.virtual('minNextBid').get(function next() { return minNextBid(this) })
auctionSchema.virtual('bidsCount').get(function count() { return this.bids?.length ?? 0 })
auctionSchema.virtual('topBidderId').get(function top() { return topBid(this)?.bidderId ?? null })
auctionSchema.virtual('seller', { ref: 'User', localField: 'sellerId', foreignField: '_id', justOne: true })
auctionSchema.virtual('bidders', { ref: 'User', localField: 'bids.bidderId', foreignField: '_id' })

export const populateAuction = [
  { path: 'seller', select: PUBLIC_USER_FIELDS },
  { path: 'bidders', select: 'name username avatar' },
]

export const Auction = mongoose.model('Auction', auctionSchema)
