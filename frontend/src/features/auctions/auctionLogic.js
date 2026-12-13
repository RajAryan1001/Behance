// Pure auction rules shared by the reducer (as guards), selectors and the bid form (as messages).

export const topBid = (auction) => auction.bids.reduce((best, b) => (!best || b.amount > best.amount ? b : best), null)
export const currentPrice = (auction) => topBid(auction)?.amount ?? null
export const minNextBid = (auction) => {
  const top = topBid(auction)
  return top ? top.amount + auction.increment : auction.startingBid
}
export const isEnded = (auction, now = Date.now()) => Boolean(auction.cancelled) || new Date(auction.endsAt).getTime() <= now
export const timeLeftMs = (auction, now = Date.now()) => Math.max(0, new Date(auction.endsAt).getTime() - now)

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
  if (bidderId === auction.sellerId) return 'You can’t bid on your own auction.'
  const value = Number(amount)
  if (!Number.isFinite(value) || value <= 0) return 'Enter a bid amount.'
  if (!Number.isInteger(value)) return 'Bids are in whole dollars.'
  const min = minNextBid(auction)
  if (value < min) return `Bid at least US$${min.toLocaleString('en-US')}.`
  if (topBid(auction)?.bidderId === bidderId) return 'You’re already the highest bidder.'
  return null
}

export function formatTimeLeft(ms) {
  if (ms <= 0) return 'Ended'
  const s = Math.floor(ms / 1000)
  const d = Math.floor(s / 86400)
  const h = Math.floor((s % 86400) / 3600)
  const m = Math.floor((s % 3600) / 60)
  if (d > 0) return `${d}d ${h}h left`
  if (h > 0) return `${h}h ${m}m left`
  return `${m}m ${s % 60}s left`
}
