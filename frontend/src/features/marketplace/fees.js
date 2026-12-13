/**
 * Platform fee rules for every paid transaction (won auctions and accepted job bids).
 *
 * The seller / freelancer pays the fee out of the winning amount — the buyer or client pays
 * exactly the bid. CreativeHub Pro members pay no platform fee (matches the Pro page promise).
 * Amounts are whole US dollars in this demo; fees are rounded to cents.
 */
export const PLATFORM_FEE_RATE = 0.3
export const PRO_FEE_RATE = 0

export const feeRateFor = (isPro) => (isPro ? PRO_FEE_RATE : PLATFORM_FEE_RATE)

const cents = (n) => Math.round(n * 100) / 100

/** `{ amount, rate, fee, payout }` for a transaction by a seller with the given Pro status. */
export function feeBreakdown(amount, isPro = false) {
  const value = Math.max(0, Number(amount) || 0)
  const rate = feeRateFor(isPro)
  const fee = cents(value * rate)
  return { amount: value, rate, fee, payout: cents(value - fee) }
}

export const formatUSD = (n) => `US$${Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`
export const formatRate = (rate) => `${Math.round(rate * 100)}%`
