import { apiThunk } from '../../api/thunk'
import { createSelector, createSlice } from '@reduxjs/toolkit'
import { api, ensureUploaded } from '../../api/client'
import { dataLoaded } from '../../app/actions'
import { selectAllUsers } from '../users/usersSlice'
import { feeBreakdown } from '../marketplace/fees'
import { auctionStatus, topBid } from './auctionLogic'

/**
 * Artwork auctions (server-backed). The same rules as auctionLogic.js are enforced by the API;
 * status is still derived from time + bids on the client so countdowns update live. When a lot
 * ends, the server freezes the winner and fee split in `settlement`.
 */
export const mapAuction = ({ seller, bidders, status, currentPrice, minNextBid, bidsCount, topBidderId, ...a }) => ({
  ...a,
  rival: null,
  bids: (a.bids || []).map(({ id, bidderId, amount, at }) => ({ id, bidderId, amount, at })),
})

const upsert = (state, auction) => {
  const i = state.items.findIndex((x) => x.id === auction.id)
  if (i >= 0) state.items[i] = auction
  else state.items.unshift(auction)
}

/** Resolves to the new auction (use `.unwrap()` for its id). */
export const createAuction = apiThunk('auctions/create', async ({ title, image, description, startingBid, increment, durationHours, projectSlug }, { getState }) => {
  const project = projectSlug ? getState().projects.items.find((p) => p.slug === projectSlug) : null
  return mapAuction(
    await api.post('/auctions', {
      title: title.trim(),
      image: image ? await ensureUploaded(image) : undefined,
      description: description?.trim() || '',
      startingBid: Number(startingBid),
      increment: Number(increment),
      durationHours: Number(durationHours),
      ...(project ? { projectId: project.id } : {}),
    }),
  )
})

export const placeBid = apiThunk('auctions/placeBid', async ({ auctionId, amount }) =>
  mapAuction(await api.post(`/auctions/${auctionId}/bids`, { amount: Number(amount) })),
)

export const cancelAuction = apiThunk('auctions/cancel', async (id) => mapAuction(await api.post(`/auctions/${id}/cancel`)))

/** Refresh one lot (after a realtime bid event, or when its timer runs out). */
export const fetchAuction = apiThunk('auctions/fetchOne', async (id) => mapAuction(await api.get(`/auctions/${id}`)))

const auctionsSlice = createSlice({
  name: 'auctions',
  initialState: { items: [] },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => {
      state.items = payload.auctions
    })
    b.addCase(createAuction.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(placeBid.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(cancelAuction.fulfilled, (state, { payload }) => upsert(state, payload))
    b.addCase(fetchAuction.fulfilled, (state, { payload }) => upsert(state, payload))
  },
})

export default auctionsSlice.reducer

// ---- Selectors ------------------------------------------------------------------------------
export const selectAuctions = (s) => s.auctions.items
const selectAuctionMap = createSelector([selectAuctions], (items) => new Map(items.map((a) => [a.id, a])))
export const selectAuctionById = (s, id) => selectAuctionMap(s).get(id)

const selectProById = createSelector([selectAllUsers], (users) => Object.fromEntries(users.map((u) => [u.id, !!u.pro])))

/**
 * Finished sales at time `now`: winner, amount and the fee split (the server's frozen settlement
 * when available, otherwise computed from the seller's Pro status).
 */
export const selectAuctionSales = createSelector(
  [selectAuctions, selectProById, (_s, now) => now],
  (items, proById, now) =>
    items
      .filter((a) => auctionStatus(a, now) === 'sold')
      .map((a) => {
        const win = topBid(a)
        const frozen = a.settlement?.outcome === 'sold' ? { amount: a.settlement.amount, rate: a.settlement.rate, fee: a.settlement.fee, payout: a.settlement.payout } : null
        return { auction: a, winnerId: win.bidderId, ...(frozen || feeBreakdown(win.amount, proById[a.sellerId])) }
      }),
)
