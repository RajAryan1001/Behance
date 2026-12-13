// Dashboard › Bids & Auctions, CreativeHub Pro and the platform-fee ledger.
import { Router } from 'express'
import { env } from '../../config/env.js'
import { requireAuth, requireRole } from '../../middlewares/auth.js'
import { ok } from '../../utils/response.js'
import { feeBreakdown, isProActive } from '../../utils/marketplace.js'
import { Auction } from '../auctions/auction.model.js'
import { JobBid } from '../jobs/jobBid.model.js'
import { Job } from '../jobs/job.model.js'
import { Project } from '../projects/project.model.js'
import { Follow } from '../users/follow.model.js'
import { Application } from '../jobs/job.model.js'
import { notify } from '../notifications/notification.service.js'

const r = Router()
const sum = (arr, k) => Math.round(arr.reduce((n, x) => n + (x[k] || 0), 0) * 100) / 100

/** The signed-in user's completed sales (won auctions they sold + accepted job bids they won). */
r.get('/sales', requireAuth, async (req, res) => {
  const [auctions, bids] = await Promise.all([
    Auction.find({ sellerId: req.userId, 'settlement.outcome': 'sold' }).sort({ settledAt: -1 }).lean(),
    JobBid.find({ bidderId: req.userId, status: 'accepted' }).sort({ decidedAt: -1 }).populate('job', 'title company').lean({ virtuals: false }),
  ])
  const sales = [
    ...auctions.map((a) => ({ kind: 'auction', id: String(a._id), title: a.title, at: a.settledAt, amount: a.settlement.amount, rate: a.settlement.rate, fee: a.settlement.fee, payout: a.settlement.payout })),
    ...bids.map((b) => ({ kind: 'job', id: String(b._id), title: b.job?.title || 'Job', company: b.job?.company, at: b.decidedAt, amount: b.amount, ...b.settlement })),
  ].sort((a, b) => new Date(b.at) - new Date(a.at))
  ok(res, { sales, totals: { gross: sum(sales, 'amount'), fees: sum(sales, 'fee'), payout: sum(sales, 'payout') } })
})

/** Preview the fee split for an amount at the user's current Pro status. */
r.get('/fee-preview', requireAuth, (req, res) => ok(res, feeBreakdown(Number(req.query.amount) || 0, isProActive(req.user))))

/** Dashboard headline numbers. */
r.get('/dashboard', requireAuth, async (req, res) => {
  const uid = req.user._id
  const [published, drafts, followers, following, postedJobs, applications, activeBids, liveAuctions] = await Promise.all([
    Project.countDocuments({ ownerId: uid, status: 'published' }),
    Project.countDocuments({ ownerId: uid, status: 'draft' }),
    Follow.countDocuments({ followeeId: uid }),
    Follow.countDocuments({ followerId: uid }),
    Job.countDocuments({ postedBy: uid }),
    Application.countDocuments({ applicantId: uid }),
    JobBid.countDocuments({ bidderId: uid, status: 'pending' }),
    Auction.countDocuments({ sellerId: uid, cancelled: false, endsAt: { $gt: new Date() } }),
  ])
  ok(res, {
    projects: { published, drafts },
    audience: { followers, following, views: req.user.stats?.views || 0, appreciations: req.user.stats?.appreciations || 0 },
    hiring: { postedJobs, applications, activeBids },
    auctions: { live: liveAuctions },
    pro: { active: isProActive(req.user), until: req.user.proUntil },
  })
})

// ---- CreativeHub Pro ---------------------------------------------------------------------------
// Trial only (no payment integration): Pro removes the platform fee on sales.
r.post('/pro/trial', requireAuth, async (req, res) => {
  if (isProActive(req.user)) return ok(res, { pro: true, proUntil: req.user.proUntil })
  req.user.pro = true
  req.user.proUntil = new Date(Date.now() + env.PRO_TRIAL_DAYS * 24 * 3600 * 1000)
  await req.user.save()
  await notify({ userId: req.user._id, type: 'custom', text: `Your ${env.PRO_TRIAL_DAYS}-day CreativeHub Pro trial has started — 0% platform fee on sales.`, link: '/pro' })
  ok(res, { pro: true, proUntil: req.user.proUntil })
})

r.delete('/pro', requireAuth, async (req, res) => {
  req.user.pro = false
  req.user.proUntil = null
  await req.user.save()
  ok(res, { pro: false })
})

// ---- Platform ledger (admin) -------------------------------------------------------------------
r.get('/platform-earnings', requireAuth, requireRole('admin'), async (_req, res) => {
  const [auctions, bids] = await Promise.all([
    Auction.find({ 'settlement.outcome': 'sold' }).select('title settlement settledAt').lean(),
    JobBid.find({ status: 'accepted' }).select('amount settlement decidedAt').lean(),
  ])
  const rows = [
    ...auctions.map((a) => ({ kind: 'auction', id: String(a._id), title: a.title, at: a.settledAt, amount: a.settlement.amount, fee: a.settlement.fee })),
    ...bids.map((b) => ({ kind: 'job', id: String(b._id), at: b.decidedAt, amount: b.amount, fee: b.settlement?.fee || 0 })),
  ]
  ok(res, { transactions: rows.length, gross: sum(rows, 'amount'), fees: sum(rows, 'fee'), rows })
})

export default r
