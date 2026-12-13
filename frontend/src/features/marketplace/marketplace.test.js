import { describe, expect, it } from 'vitest'
import { feeBreakdown, PLATFORM_FEE_RATE } from './fees'
import { bidError, minNextBid } from '../auctions/auctionLogic'
import { ME_ID } from '../auth/authSlice'

const HOUR = 3600 * 1000

describe('platform fee', () => {
  it('takes 30% from non-Pro sellers and nothing from Pro sellers', () => {
    expect(PLATFORM_FEE_RATE).toBe(0.3)
    expect(feeBreakdown(1000, false)).toEqual({ amount: 1000, rate: 0.3, fee: 300, payout: 700 })
    expect(feeBreakdown(1000, true)).toEqual({ amount: 1000, rate: 0, fee: 0, payout: 1000 })
    expect(feeBreakdown(333, false)).toMatchObject({ fee: 99.9, payout: 233.1 }) // rounded to cents
    expect(feeBreakdown('oops')).toMatchObject({ amount: 0, fee: 0, payout: 0 })
  })
})

describe('auction rules', () => {
  const auction = { sellerId: 'u1', startingBid: 100, increment: 10, endsAt: new Date(Date.now() + HOUR).toISOString(), bids: [] }

  it('requires the starting bid first, then top bid + increment', () => {
    expect(minNextBid(auction)).toBe(100)
    expect(bidError(auction, { amount: 90, bidderId: ME_ID })).toMatch(/at least US\$100/)
    const withBid = { ...auction, bids: [{ bidderId: 'u2', amount: 100 }] }
    expect(minNextBid(withBid)).toBe(110)
    expect(bidError(withBid, { amount: 105, bidderId: ME_ID })).toMatch(/at least US\$110/)
    expect(bidError(withBid, { amount: 110, bidderId: ME_ID })).toBeNull()
  })

  it('refuses sellers, decimals, the current leader and ended auctions', () => {
    expect(bidError(auction, { amount: 200, bidderId: 'u1' })).toMatch(/own auction/)
    expect(bidError(auction, { amount: 100.5, bidderId: ME_ID })).toMatch(/whole dollars/)
    expect(bidError({ ...auction, bids: [{ bidderId: ME_ID, amount: 100 }] }, { amount: 200, bidderId: ME_ID })).toMatch(/already the highest/)
    expect(bidError(auction, { amount: 200, bidderId: ME_ID }, Date.now() + 2 * HOUR)).toMatch(/ended/)
  })
})
