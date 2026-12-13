import { createSelector } from '@reduxjs/toolkit'
import { selectAuctionSales } from '../auctions/auctionsSlice'
import { selectJobSales } from '../hiring/hiringSlice'

/**
 * What the platform earned from the 30% fee across every finished transaction (demo ledger).
 * `now` decides which auctions have ended — pass the same clock the page renders with.
 */
export const selectPlatformEarnings = createSelector(
  [(s, now) => selectAuctionSales(s, now), selectJobSales],
  (auctionSales, jobSales) => {
    const sum = (rows, key) => Math.round(rows.reduce((t, r) => t + r[key], 0) * 100) / 100
    return {
      auctions: { count: auctionSales.length, volume: sum(auctionSales, 'amount'), fees: sum(auctionSales, 'fee') },
      jobs: { count: jobSales.length, volume: sum(jobSales, 'amount'), fees: sum(jobSales, 'fee') },
      total: sum([...auctionSales, ...jobSales], 'fee'),
      volume: sum([...auctionSales, ...jobSales], 'amount'),
    }
  },
)
