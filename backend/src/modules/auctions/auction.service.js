import mongoose from '../../config/mongoose.js'
import { ApiError } from '../../utils/ApiError.js'
import { auctionStatus, bidError, feeBreakdown, isProActive, topBid } from '../../utils/marketplace.js'
import { pageMeta, sameId } from '../../utils/helpers.js'
import { emitToRoom } from '../../realtime/socket.js'
import { logger } from '../../config/logger.js'
import { User } from '../users/user.model.js'
import { Project } from '../projects/project.model.js'
import { notify } from '../notifications/notification.service.js'
import { Auction, populateAuction } from './auction.model.js'

const HOUR = 3600 * 1000
const usd = (n) => `US$${Number(n).toLocaleString('en-US')}`

export async function list({ status, seller, sort, page, limit }) {
  const now = new Date()
  const filter = {}
  if (status === 'live') Object.assign(filter, { cancelled: false, endsAt: { $gt: now } })
  if (status === 'ended') Object.assign(filter, { $or: [{ cancelled: true }, { endsAt: { $lte: now } }] })
  if (seller) filter.sellerId = seller
  const sorts = { ending: { endsAt: 1 }, newest: { createdAt: -1 }, popular: { updatedAt: -1 } } // popular = most recently bid on
  const [items, total] = await Promise.all([
    Auction.find(filter).sort(sorts[sort] || sorts.ending).skip((page - 1) * limit).limit(limit).populate(populateAuction),
    Auction.countDocuments(filter),
  ])
  return { items, meta: pageMeta({ page, limit }, total) }
}

export async function get(id) {
  let auction = await Auction.findById(id).populate(populateAuction)
  if (!auction) throw ApiError.notFound('Auction not found')
  // Settle lazily if the sweep hasn't reached it yet
  if (!auction.settledAt && auctionStatus(auction) !== 'live') {
    await settle(auction)
    auction = await Auction.findById(id).populate(populateAuction)
  }
  return auction
}

export async function create(user, { title, image, description, startingBid, increment, durationHours, projectId }) {
  let projectSlug = null
  if (projectId) {
    const project = await Project.findOne({ _id: projectId, ownerId: user._id })
    if (!project) throw ApiError.badRequest('You can only auction artwork from your own projects', { projectId: 'Not your project' })
    projectSlug = project.slug
    image = image || project.cover
    title = title || project.title
  }
  if (!image) throw ApiError.badRequest('Add an image of the artwork', { image: 'Required' })
  return Auction.create({
    sellerId: user._id,
    projectId: projectId || null,
    projectSlug,
    title,
    image,
    description,
    startingBid,
    increment,
    endsAt: new Date(Date.now() + durationHours * HOUR),
  })
}

/**
 * Place a bid. Rules are the shared marketplace rules (same as the UI). The document uses
 * optimistic concurrency, so two simultaneous bids can't both be accepted against a stale top bid:
 * the loser of the race is re-validated against the fresh state and retried.
 */
export async function placeBid(id, user, amount) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const auction = await Auction.findById(id)
    if (!auction) throw ApiError.notFound('Auction not found')
    const error = bidError(auction, { amount, bidderId: user._id })
    if (error) throw ApiError.badRequest(error, { amount: error })

    const previousTop = topBid(auction)
    auction.bids.push({ bidderId: user._id, amount, at: new Date() })
    try {
      await auction.save()
    } catch (e) {
      if (e instanceof mongoose.Error.VersionError) continue
      throw e
    }

    const payload = { auctionId: String(auction._id), amount, bidderId: String(user._id), bidsCount: auction.bids.length, minNextBid: amount + auction.increment }
    emitToRoom(`auction:${auction._id}`, 'auction:bid', payload)
    await Promise.all([
      notify({ userId: auction.sellerId, type: 'bid', actorId: user._id, auctionId: auction._id, text: `New bid of ${usd(amount)} on “${auction.title}”`, link: `/auctions/${auction._id}` }),
      previousTop && !sameId(previousTop.bidderId, user._id)
        ? notify({ userId: previousTop.bidderId, type: 'outbid', actorId: user._id, auctionId: auction._id, text: `${user.name} outbid you on “${auction.title}” (${usd(amount)}).`, link: `/auctions/${auction._id}` })
        : null,
    ])
    return auction.populate(populateAuction)
  }
  throw ApiError.conflict('Bidding is very busy on this lot — please try again')
}

/** Sellers can cancel only while nobody has bid. */
export async function cancel(id, userId) {
  const auction = await Auction.findById(id)
  if (!auction) throw ApiError.notFound('Auction not found')
  if (!sameId(auction.sellerId, userId)) throw ApiError.forbidden('Only the seller can cancel this auction')
  if (auction.bids.length) throw ApiError.badRequest('An auction with bids can’t be cancelled')
  if (auctionStatus(auction) !== 'live') throw ApiError.badRequest('This auction has already ended')
  auction.cancelled = true
  auction.settledAt = new Date()
  await auction.save()
  return auction
}

export async function selling(userId) {
  return Auction.find({ sellerId: userId }).sort({ createdAt: -1 }).populate(populateAuction)
}

/** Lots the user has bid on, with whether they're currently winning. */
export async function bidding(userId) {
  const auctions = await Auction.find({ 'bids.bidderId': userId }).sort({ endsAt: 1 }).populate(populateAuction)
  return auctions.map((a) => {
    const mine = a.bids.filter((b) => sameId(b.bidderId, userId))
    return { ...a.toJSON(), myTopBid: Math.max(...mine.map((b) => b.amount)), leading: sameId(topBid(a)?.bidderId, userId) }
  })
}

// ---- Settlement ----------------------------------------------------------------------------------
/** Freeze the result of an ended auction exactly once and notify both sides. */
export async function settle(auction) {
  const status = auctionStatus(auction)
  if (status === 'live' || auction.settledAt) return false
  const win = topBid(auction)
  let settlement = { outcome: 'unsold', winnerId: null }
  if (status === 'sold') {
    const seller = await User.findById(auction.sellerId).select('pro proUntil')
    settlement = { outcome: 'sold', winnerId: win.bidderId, ...feeBreakdown(win.amount, isProActive(seller)) }
  }
  // Conditional update: only the first settler wins (sweep vs. lazy settle)
  const res = await Auction.updateOne({ _id: auction._id, settledAt: null }, { settledAt: new Date(), settlement })
  if (!res.modifiedCount) return false

  if (status === 'sold') {
    await Promise.all([
      notify({ userId: win.bidderId, type: 'auction_won', auctionId: auction._id, text: `You won “${auction.title}” for ${usd(win.amount)} 🎉`, link: `/auctions/${auction._id}` }),
      notify({ userId: auction.sellerId, type: 'auction_sold', auctionId: auction._id, text: `“${auction.title}” sold for ${usd(win.amount)} — your payout is ${usd(settlement.payout)}`, link: `/auctions/${auction._id}` }),
    ])
  } else if (status === 'unsold') {
    await notify({ userId: auction.sellerId, type: 'auction_unsold', auctionId: auction._id, text: `“${auction.title}” ended without bids`, link: `/auctions/${auction._id}` })
  }
  return true
}

export async function settleEnded() {
  const due = await Auction.find({ settledAt: null, $or: [{ endsAt: { $lte: new Date() } }, { cancelled: true }] }).limit(200)
  let n = 0
  for (const a of due) {
    try {
      if (await settle(a)) n++
    } catch (e) {
      logger.error(`Auction settlement failed for ${a._id}: ${e.message}`)
    }
  }
  if (n) logger.info(`Settled ${n} auction(s)`)
  return n
}
