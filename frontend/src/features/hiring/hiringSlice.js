import { apiThunk } from '../../api/thunk'
import { createSelector, createSlice } from '@reduxjs/toolkit'
import { api } from '../../api/client'
import { dataLoaded, clearUserData } from '../../app/actions'
import { selectSeedJobs } from '../catalog/catalogSlice'
import { ME_ID } from '../auth/authSlice'
import { selectAllUsers } from '../users/usersSlice'
import { feeBreakdown } from '../marketplace/fees'
import { fetchConversations } from '../messages/messagesSlice'

// ---- API → store mappers ------------------------------------------------------------------------
export const mapJob = ({ poster, similar, savedByMe, isMine, myApplication, myBid, ...j }) => ({
  ...j,
  postedByMe: j.postedBy === ME_ID,
})
export const mapBid = ({ job, bidder, createdAt, updatedAt, ...b }) => ({ ...b, at: b.at || createdAt })
export const mapApplication = ({ job, applicant, createdAt, updatedAt, ...a }) => ({ ...a, at: a.at || createdAt })
const mapInquiry = ({ creator, client, createdAt, updatedAt, ...q }) => ({ ...q, at: q.at || createdAt })
const mapRequest = ({ service, requester, owner, createdAt, updatedAt, ...r }) => ({ ...r, at: r.at || createdAt })

// ---- Thunks (same names the components dispatch) -------------------------------------------------
export const applyToJob = apiThunk('hiring/applyToJob', async ({ jobId, name, email, portfolio, rate = '', note }) =>
  mapApplication(await api.post(`/jobs/${jobId}/apply`, { name, email, portfolio, rate, note })),
)

export const withdrawApplication = apiThunk('hiring/withdrawApplication', async (jobId) => {
  await api.delete(`/jobs/${jobId}/apply`)
  return jobId
})

export const toggleSaveCreative = apiThunk('hiring/toggleSaveCreative', async (userId) => api.post(`/users/me/saved-creatives/${userId}`))
export const toggleSaveJob = apiThunk('hiring/toggleSaveJob', async (jobId) => api.post(`/jobs/${jobId}/save`))

/** Resolves to the created job (use `.unwrap()` to get its id). */
export const postJob = apiThunk('hiring/postJob', async (data) => {
  const body = {
    title: data.title,
    company: data.company,
    field: data.field,
    type: data.type,
    workplace: data.workplace,
    location: data.location,
    description: data.description,
    responsibilities: data.responsibilities,
    requirements: data.requirements,
    logoStyle: data.logoStyle,
    letterColor: data.letterColor,
    ...(data.type === 'Freelance' ? { budgetMin: data.budgetMin, budgetMax: data.budgetMax } : { salary: data.salary }),
  }
  return mapJob(await api.post('/jobs', body))
})

export const deletePostedJob = apiThunk('hiring/deletePostedJob', async (id) => {
  await api.delete(`/jobs/${id}`)
  return id
})

/** Freelance job bidding (a reverse auction). Re-bidding replaces my previous pending bid. */
export const placeJobBid = apiThunk('hiring/placeJobBid', async ({ jobId, amount, days, note = '' }) =>
  mapBid(await api.post(`/jobs/${jobId}/bids`, { amount: Number(amount), days: Number(days), note })),
)

export const withdrawJobBid = apiThunk('hiring/withdrawJobBid', async (jobId) => {
  await api.delete(`/jobs/${jobId}/bids`)
  return jobId
})

export const acceptJobBid = apiThunk('hiring/acceptJobBid', async ({ jobId, bidId }) => {
  const { job, bid } = await api.post(`/jobs/${jobId}/bids/${bidId}/accept`)
  return { job: mapJob(job), bid: mapBid(bid) }
})

export const declineJobBid = apiThunk('hiring/declineJobBid', async (bidId, { getState }) => {
  const bid = getState().hiring.jobBids.find((b) => b.id === bidId)
  return mapBid(await api.post(`/jobs/${bid.jobId}/bids/${bidId}/decline`))
})

/** "Hire" inquiry: the server also opens a conversation with the creator. */
export const sendInquiry = apiThunk('hiring/sendInquiry', async ({ creatorId, projectType, budget, timeline, message }, { dispatch }) => {
  const { inquiry, conversationId } = await api.post('/hire/inquiries', { creatorId, projectType, budget, timeline, message })
  dispatch(fetchConversations())
  return { ...mapInquiry(inquiry), conversationId }
})

/** Service request: the server also opens a conversation with the seller. */
export const requestService = apiThunk('hiring/requestService', async ({ serviceId, brief }, { dispatch }) => {
  const req = mapRequest(await api.post(`/services/${serviceId}/request`, { message: brief }))
  dispatch(fetchConversations())
  return req
})

// ---- Slice -------------------------------------------------------------------------------------------
const initialState = { applications: [], savedJobs: [], inquiries: [], serviceRequests: [], postedJobs: [], savedCreatives: [], jobBids: [] }

const toggleIn = (list, id) => {
  const i = list.indexOf(id)
  if (i >= 0) list.splice(i, 1)
  else list.push(id)
}

const hiringSlice = createSlice({
  name: 'hiring',
  initialState,
  reducers: {},
  extraReducers: (b) => {
    b.addCase(dataLoaded, (state, { payload }) => Object.assign(state, payload.hiring))
    b.addCase(clearUserData, () => initialState)

    b.addCase(applyToJob.fulfilled, (state, { payload }) => {
      state.applications = state.applications.filter((a) => a.jobId !== payload.jobId)
      state.applications.push(payload)
    })
    b.addCase(withdrawApplication.fulfilled, (state, { payload: jobId }) => {
      state.applications = state.applications.filter((a) => a.jobId !== jobId)
    })
    // Optimistic bookmark toggles
    b.addCase(toggleSaveCreative.pending, (state, { meta }) => toggleIn(state.savedCreatives, meta.arg))
    b.addCase(toggleSaveCreative.rejected, (state, { meta }) => toggleIn(state.savedCreatives, meta.arg))
    b.addCase(toggleSaveJob.pending, (state, { meta }) => toggleIn(state.savedJobs, meta.arg))
    b.addCase(toggleSaveJob.rejected, (state, { meta }) => toggleIn(state.savedJobs, meta.arg))

    b.addCase(postJob.fulfilled, (state, { payload }) => {
      state.postedJobs.unshift(payload)
    })
    b.addCase(deletePostedJob.fulfilled, (state, { payload: id }) => {
      state.postedJobs = state.postedJobs.filter((j) => j.id !== id)
      state.jobBids = state.jobBids.filter((x) => x.jobId !== id)
    })
    b.addCase(placeJobBid.fulfilled, (state, { payload }) => {
      state.jobBids = state.jobBids.filter((x) => x.id !== payload.id && !(x.jobId === payload.jobId && x.bidderId === payload.bidderId && x.status === 'pending'))
      state.jobBids.push(payload)
    })
    b.addCase(withdrawJobBid.fulfilled, (state, { payload: jobId }) => {
      state.jobBids = state.jobBids.filter((x) => !(x.jobId === jobId && x.bidderId === ME_ID && x.status === 'pending'))
    })
    b.addCase(acceptJobBid.fulfilled, (state, { payload: { job, bid } }) => {
      const j = state.postedJobs.find((x) => x.id === job.id)
      if (j) Object.assign(j, { status: job.status, hiredBidId: job.hiredBidId, hiredAt: job.hiredAt })
      state.jobBids.forEach((x) => {
        if (x.jobId === job.id && x.status === 'pending') x.status = x.id === bid.id ? 'accepted' : 'declined'
      })
      const mine = state.jobBids.find((x) => x.id === bid.id)
      if (mine) Object.assign(mine, bid)
    })
    b.addCase(declineJobBid.fulfilled, (state, { payload }) => {
      const x = state.jobBids.find((y) => y.id === payload.id)
      if (x) x.status = 'declined'
    })
    b.addCase(sendInquiry.fulfilled, (state, { payload }) => {
      state.inquiries.unshift(payload)
    })
    b.addCase(requestService.fulfilled, (state, { payload }) => {
      state.serviceRequests.unshift(payload)
    })
  },
})

export default hiringSlice.reducer

// ---- Selectors ---------------------------------------------------------------------------------------
const selectPosted = (s) => s.hiring.postedJobs || []
/** Jobs the current user posted (newest first) followed by the rest of the job board. */
export const selectAllJobs = createSelector([selectPosted, selectSeedJobs], (posted, seed) => [...posted, ...seed])
const selectJobMap = createSelector([selectAllJobs], (jobs) => new Map(jobs.map((j) => [j.id, j])))
export const selectJobById = (s, id) => selectJobMap(s).get(id)

export const selectJobBids = (s) => s.hiring.jobBids || []
const selectProById = createSelector([selectAllUsers], (users) => Object.fromEntries(users.map((u) => [u.id, !!u.pro])))

/** Bids on one job, lowest first (the usual way clients compare a reverse auction). */
export const selectBidsForJob = createSelector([selectJobBids, (_s, jobId) => jobId], (bids, jobId) =>
  bids.filter((b) => b.jobId === jobId).sort((a, b) => a.amount - b.amount),
)
export const selectMyBidForJob = (s, jobId) => selectJobBids(s).find((b) => b.jobId === jobId && b.bidderId === ME_ID && b.status !== 'declined')
export const selectMyJobBids = createSelector([selectJobBids], (bids) => bids.filter((b) => b.bidderId === ME_ID))

/** Accepted job bids with the fee split — the server's frozen settlement when present. */
export const selectJobSales = createSelector([selectJobBids, selectProById], (bids, proById) =>
  bids
    .filter((b) => b.status === 'accepted')
    .map((bid) => ({ bid, ...(bid.settlement?.fee != null ? { amount: bid.amount, rate: bid.settlement.rate, fee: bid.settlement.fee, payout: bid.settlement.payout } : feeBreakdown(bid.amount, proById[bid.bidderId])) })),
)
