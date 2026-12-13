// Pure marketplace rules — ported 1:1 from the frontend (features/marketplace/fees.js and
// features/auctions/auctionLogic.js) so the server enforces exactly what the UI shows.
import { env } from '../config/env.js'

export const PRO_FEE_RATE = 0
const cents = (n) => Math.round(n * 100) / 100

/** A user counts as Pro while `pro` is set and the trial/subscription hasn't lapsed. */
export const isProActive = (user, now = Date.now()) => Boolean(user?.pro) && (!user.proUntil || new Date(user.proUntil).getTime() > now)

export const feeRateFor = (isPro, platformRate = env.PLATFORM_FEE_RATE) => (isPro ? PRO_FEE_RATE : platformRate)

/** `{ amount, rate, fee, payout }` — the seller / freelancer pays the fee out of the amount. */
export function feeBreakdown(amount, isPro = false, platformRate = env.PLATFORM_FEE_RATE) {
  const value = Math.max(0, Number(amount) || 0)
  const rate = feeRateFor(isPro, platformRate)
  const fee = cents(value * rate)
  return { amount: value, rate, fee, payout: cents(value - fee) }
}

// ---- Auctions ------------------------------------------------------------------------------
const idOf = (v) => (v == null ? null : String(v._id ?? v))

export const topBid = (auction) => (auction.bids || []).reduce((best, b) => (!best || b.amount > best.amount ? b : best), null)
export const minNextBid = (auction) => {
  const top = topBid(auction)
  return top ? top.amount + auction.increment : auction.startingBid
}
export const isEnded = (auction, now = Date.now()) => Boolean(auction.cancelled) || new Date(auction.endsAt).getTime() <= now

/** 'live' | 'sold' | 'unsold' | 'cancelled' */
export function auctionStatus(auction, now = Date.now()) {
  if (auction.cancelled) return 'cancelled'
  if (!isEnded(auction, now)) return 'live'
  return topBid(auction) ? 'sold' : 'unsold'
}

/** Why a bid would be refused, or null when it is valid. */
export function bidError(auction, { amount, bidderId }, now = Date.now()) {
  if (!auction) return 'This auction no longer exists.'
  if (isEnded(auction, now)) return 'This auction has ended.'
  if (idOf(bidderId) === idOf(auction.sellerId)) return 'You can’t bid on your own auction.'
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) return 'Enter a bid amount.'
  if (!Number.isInteger(value)) return 'Bids are in whole dollars.'
  const min = minNextBid(auction)
  if (value < min) return `Bid at least US$${min.toLocaleString('en-US')}.`
  if (idOf(topBid(auction)?.bidderId) === idOf(bidderId)) return 'You’re already the highest bidder.'
  return null
}
