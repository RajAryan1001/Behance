import { test } from 'node:test'
import assert from 'node:assert/strict'
import { auctionStatus, bidError, feeBreakdown, isProActive, minNextBid, topBid } from '../src/utils/marketplace.js'

const HOUR = 3600e3
const auction = (over = {}) => ({
  sellerId: 'seller',
  startingBid: 100,
  increment: 10,
  endsAt: new Date(Date.now() + HOUR).toISOString(),
  bids: [],
  ...over,
})

test('fee: 30% for regular sellers, 0% for Pro, rounded to cents', () => {
  assert.deepEqual(feeBreakdown(1000, false, 0.3), { amount: 1000, rate: 0.3, fee: 300, payout: 700 })
  assert.deepEqual(feeBreakdown(1000, true, 0.3), { amount: 1000, rate: 0, fee: 0, payout: 1000 })
  assert.deepEqual(feeBreakdown(99.99, false, 0.3), { amount: 99.99, rate: 0.3, fee: 30, payout: 69.99 })
  assert.equal(feeBreakdown(-5, false, 0.3).amount, 0)
})

test('Pro is active only until proUntil', () => {
  assert.equal(isProActive({ pro: true, proUntil: null }), true)
  assert.equal(isProActive({ pro: true, proUntil: new Date(Date.now() + HOUR) }), true)
  assert.equal(isProActive({ pro: true, proUntil: new Date(Date.now() - HOUR) }), false)
  assert.equal(isProActive({ pro: false }), false)
})

test('auction status is derived from time, bids and cancellation', () => {
  assert.equal(auctionStatus(auction()), 'live')
  assert.equal(auctionStatus(auction({ endsAt: new Date(Date.now() - 1).toISOString() })), 'unsold')
  assert.equal(auctionStatus(auction({ endsAt: new Date(Date.now() - 1).toISOString(), bids: [{ bidderId: 'a', amount: 100 }] })), 'sold')
  assert.equal(auctionStatus(auction({ cancelled: true })), 'cancelled')
})

test('next bid = starting bid, then top bid + increment', () => {
  const a = auction()
  assert.equal(minNextBid(a), 100)
  a.bids.push({ bidderId: 'x', amount: 100 }, { bidderId: 'y', amount: 130 })
  assert.equal(topBid(a).amount, 130)
  assert.equal(minNextBid(a), 140)
})

test('bid rules match the frontend form', () => {
  const a = auction({ bids: [{ bidderId: 'leader', amount: 120 }] })
  assert.match(bidError(a, { amount: 200, bidderId: 'seller' }), /own auction/)
  assert.match(bidError(a, { amount: 125, bidderId: 'x' }), /at least US\$130/)
  assert.match(bidError(a, { amount: 130.5, bidderId: 'x' }), /whole dollars/)
  assert.match(bidError(a, { amount: 200, bidderId: 'leader' }), /already the highest/)
  assert.match(bidError(auction({ endsAt: new Date(0).toISOString() }), { amount: 500, bidderId: 'x' }), /ended/)
  assert.equal(bidError(a, { amount: 130, bidderId: 'x' }), null)
})

test('bid rules compare ObjectId-like values by string', () => {
  const oid = (s) => ({ toString: () => s, _id: { toString: () => s } })
  const a = auction({ sellerId: oid('s1'), bids: [{ bidderId: oid('b1'), amount: 100 }] })
  assert.match(bidError(a, { amount: 500, bidderId: 's1' }), /own auction/)
  assert.match(bidError(a, { amount: 500, bidderId: oid('b1') }), /already the highest/)
})
