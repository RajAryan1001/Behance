import { ApiError } from '../../utils/ApiError.js'
import { feeBreakdown, isProActive } from '../../utils/marketplace.js'
import { pageMeta, sameId, searchRegex } from '../../utils/helpers.js'
import { User, PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { Project } from '../projects/project.model.js'
import { notify } from '../notifications/notification.service.js'
import { Application, Job, populatePoster } from './job.model.js'
import { JobBid } from './jobBid.model.js'

const populateBidder = { path: 'bidder', select: PUBLIC_USER_FIELDS }
const BID_CAP_MULTIPLIER = 3 // same "far above the budget" rule as the frontend bid form

// ---- Browse ----------------------------------------------------------------------------------
function buildFilter({ type, q, workplace, field, company }) {
  const filter = { status: { $ne: 'closed' } }
  if (type === 'freelance') filter.type = 'Freelance'
  if (type === 'full-time') filter.type = 'Full-Time'
  if (workplace?.length) filter.workplace = { $in: workplace }
  if (field?.length) filter.field = { $in: field }
  if (company) filter.company = searchRegex(company)
  if (q) {
    const rx = searchRegex(q)
    filter.$or = [{ title: rx }, { company: rx }, { description: rx }, { location: rx }]
  }
  return filter
}

/** Viewer-specific flags for job cards / detail. */
async function decorate(jobs, viewer) {
  const list = jobs.map((j) => (j.toJSON ? j.toJSON() : j))
  if (!viewer) return list.map((j) => ({ ...j, savedByMe: false, isMine: false }))
  const ids = list.map((j) => j.id)
  const [apps, bids] = await Promise.all([
    Application.find({ applicantId: viewer._id, jobId: { $in: ids } }).select('jobId status createdAt').lean(),
    JobBid.find({ bidderId: viewer._id, jobId: { $in: ids }, status: { $ne: 'declined' } }).select('jobId amount days status').lean(),
  ])
  const appBy = new Map(apps.map((a) => [String(a.jobId), { id: String(a._id), status: a.status, at: a.createdAt }]))
  const bidBy = new Map(bids.map((b) => [String(b.jobId), { id: String(b._id), amount: b.amount, days: b.days, status: b.status }]))
  const saved = new Set((viewer.savedJobs || []).map(String))
  return list.map((j) => ({
    ...j,
    savedByMe: saved.has(j.id),
    isMine: sameId(j.postedBy, viewer._id),
    myApplication: appBy.get(j.id) || null,
    myBid: bidBy.get(j.id) || null,
  }))
}

export async function list(query, viewer) {
  const { page, limit, sort } = query
  const filter = buildFilter(query)

  let docs
  if (sort === 'recent') docs = await Job.find(filter).sort({ postedAt: -1 }).skip((page - 1) * limit).limit(limit)
  else if (sort === 'budget') docs = await Job.find(filter).sort({ budgetMax: -1, postedAt: -1 }).skip((page - 1) * limit).limit(limit)
  else {
    // Best match: jobs in the fields the viewer publishes in come first, then verified/Pro companies
    const fields = viewer ? await Project.distinct('field', { ownerId: viewer._id, status: 'published' }) : []
    const ranked = await Job.aggregate([
      { $match: filter },
      { $addFields: { _match: { $cond: [{ $in: ['$field', fields] }, 1, 0] } } },
      { $sort: { _match: -1, companyVerified: -1, companyPro: -1, postedAt: -1 } },
      { $skip: (page - 1) * limit },
      { $limit: limit },
      { $project: { _id: 1 } },
    ])
    const byId = new Map((await Job.find({ _id: { $in: ranked.map((r) => r._id) } })).map((j) => [String(j._id), j]))
    docs = ranked.map((r) => byId.get(String(r._id))).filter(Boolean)
  }
  const total = await Job.countDocuments(filter)
  return { items: await decorate(docs, viewer), meta: pageMeta({ page, limit }, total) }
}

export async function get(id, viewer) {
  const job = await Job.findById(id).populate(populatePoster)
  if (!job) throw ApiError.notFound('Job not found')
  const [decorated] = await decorate([job], viewer)
  const similar = await Job.find({ _id: { $ne: job._id }, field: job.field, status: { $ne: 'closed' } }).sort({ postedAt: -1 }).limit(3)
  return { ...decorated, similar }
}

async function ownJob(id, userId) {
  const job = await Job.findById(id)
  if (!job) throw ApiError.notFound('Job not found')
  if (!sameId(job.postedBy, userId)) throw ApiError.forbidden('Only the client who posted this job can do that')
  return job
}

// ---- Post / manage ---------------------------------------------------------------------------
export async function create(user, data) {
  const freelance = data.type === 'Freelance'
  return Job.create({
    ...data,
    postedBy: user._id,
    location: freelance && data.workplace === 'Remote' ? 'Remote' : data.location || 'Remote',
    budgetMin: freelance ? data.budgetMin : null,
    budgetMax: freelance ? data.budgetMax : null,
    salary: freelance ? null : data.salary,
    companyPro: isProActive(user),
    logo: data.logo || `https://picsum.photos/seed/logo-${encodeURIComponent(data.company)}/120/120`,
    postedAt: new Date(),
  })
}

export async function update(id, userId, changes) {
  const job = await ownJob(id, userId)
  if (job.status === 'hired' && changes.status) throw ApiError.badRequest('This job already has a hire')
  job.set(changes)
  if (job.type === 'Freelance' && job.budgetMin && job.budgetMax && job.budgetMax < job.budgetMin) {
    throw ApiError.badRequest('Budget maximum must be at least the minimum', { budgetMax: 'Must be at least the minimum' })
  }
  await job.save()
  return job
}

export async function remove(id, userId) {
  const job = await ownJob(id, userId)
  if (job.status === 'hired') throw ApiError.badRequest('A job with an accepted bid can’t be deleted — close it instead')
  await Promise.all([job.deleteOne(), JobBid.deleteMany({ jobId: job._id }), Application.deleteMany({ jobId: job._id }), User.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } })])
}

export async function postedBy(userId) {
  const jobs = await Job.find({ postedBy: userId }).sort({ postedAt: -1 })
  return jobs
}

// ---- Save ------------------------------------------------------------------------------------
export async function toggleSave(user, jobId) {
  if (!(await Job.exists({ _id: jobId }))) throw ApiError.notFound('Job not found')
  const saved = (user.savedJobs || []).some((id) => sameId(id, jobId))
  await User.updateOne({ _id: user._id }, saved ? { $pull: { savedJobs: jobId } } : { $addToSet: { savedJobs: jobId } })
  return { saved: !saved }
}

export async function savedJobs(user) {
  const jobs = await Job.find({ _id: { $in: user.savedJobs || [] } }).sort({ postedAt: -1 })
  return decorate(jobs, user)
}

// ---- Applications ----------------------------------------------------------------------------
export async function apply(jobId, user, data) {
  const job = await Job.findById(jobId)
  if (!job) throw ApiError.notFound('Job not found')
  if (job.status !== 'open') throw ApiError.badRequest('This job is no longer accepting applications')
  if (sameId(job.postedBy, user._id)) throw ApiError.badRequest('You can’t apply to your own job')
  const existing = await Application.findOne({ jobId, applicantId: user._id })
  const app = await Application.findOneAndUpdate(
    { jobId, applicantId: user._id },
    { ...data, status: 'Submitted' },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  if (!existing) {
    await Job.updateOne({ _id: jobId }, { $inc: { applicants: 1 } })
    if (job.postedBy) await notify({ userId: job.postedBy, type: 'application', actorId: user._id, jobId: job._id, text: `New application for “${job.title}”`, link: `/dashboard?tab=hiring` })
  }
  await notify({ userId: user._id, type: 'application', jobId: job._id, text: `Application sent to ${job.company}`, link: `/jobs/${job._id}` })
  return app
}

export async function withdraw(jobId, userId) {
  const res = await Application.deleteOne({ jobId, applicantId: userId })
  if (res.deletedCount) await Job.updateOne({ _id: jobId, applicants: { $gt: 0 } }, { $inc: { applicants: -1 } })
}

export async function myApplications(userId) {
  return Application.find({ applicantId: userId }).sort({ createdAt: -1 }).populate('job')
}

export async function applicationsFor(jobId, userId) {
  await ownJob(jobId, userId)
  const apps = await Application.find({ jobId }).sort({ createdAt: -1 }).populate({ path: 'applicant', select: PUBLIC_USER_FIELDS })
  // First look marks them as viewed
  await Application.updateMany({ jobId, status: 'Submitted' }, { status: 'Viewed' })
  return apps
}

export async function setApplicationStatus(appId, userId, status) {
  const app = await Application.findById(appId)
  if (!app) throw ApiError.notFound('Application not found')
  const job = await ownJob(app.jobId, userId)
  app.status = status
  await app.save()
  await notify({ userId: app.applicantId, type: 'application_status', jobId: job._id, text: `Your application for “${job.title}” is now: ${status}`, link: `/jobs/${job._id}` })
  return app
}

// ---- Bidding (freelance jobs) ----------------------------------------------------------------
export async function bidsFor(jobId, userId) {
  const job = await Job.findById(jobId)
  if (!job) throw ApiError.notFound('Job not found')
  // The client sees every bid (lowest first); everyone else only their own
  const filter = sameId(job.postedBy, userId) ? { jobId } : { jobId, bidderId: userId }
  return JobBid.find(filter).sort({ amount: 1, createdAt: 1 }).populate(populateBidder)
}

export async function placeBid(jobId, user, { amount, days, note }) {
  const job = await Job.findById(jobId)
  if (!job) throw ApiError.notFound('Job not found')
  if (job.type !== 'Freelance') throw ApiError.badRequest('Only freelance jobs take bids — apply instead')
  if (job.status !== 'open' || job.hiredBidId) throw ApiError.badRequest('Bidding is closed for this job')
  if (sameId(job.postedBy, user._id)) throw ApiError.badRequest('You can’t bid on your own job')
  const max = (job.budgetMax || 10000) * BID_CAP_MULTIPLIER
  if (amount > max) throw ApiError.badRequest(`That is far above the budget (max US$${max.toLocaleString('en-US')})`, { amount: 'Too high' })

  // Re-bidding replaces the previous pending bid
  const existing = await JobBid.findOne({ jobId, bidderId: user._id, status: 'pending' })
  let bid
  if (existing) {
    existing.set({ amount, days, note })
    bid = await existing.save()
  } else {
    bid = await JobBid.create({ jobId, bidderId: user._id, amount, days, note })
    await Job.updateOne({ _id: jobId }, { $inc: { bidsCount: 1 } })
  }
  if (job.postedBy) {
    await notify({ userId: job.postedBy, type: 'bid', actorId: user._id, jobId: job._id, text: `${user.name} bid US$${amount.toLocaleString('en-US')} on “${job.title}”`, link: `/dashboard?tab=bids` })
  }
  return bid.populate(populateBidder)
}

export async function withdrawBid(jobId, userId) {
  const res = await JobBid.deleteOne({ jobId, bidderId: userId, status: 'pending' })
  if (res.deletedCount) await Job.updateOne({ _id: jobId, bidsCount: { $gt: 0 } }, { $inc: { bidsCount: -1 } })
}

/** Client accepts one bid: it wins (fee frozen on it), every other bid on the job is declined. */
export async function acceptBid(jobId, bidId, userId) {
  await ownJob(jobId, userId)
  const bid = await JobBid.findOne({ _id: bidId, jobId, status: 'pending' }).populate(populateBidder)
  if (!bid) throw ApiError.notFound('Bid not found or no longer pending')

  // Claim the job atomically so two accepts can't both win
  const now = new Date()
  const job = await Job.findOneAndUpdate({ _id: jobId, status: 'open', hiredBidId: null }, { status: 'hired', hiredBidId: bid._id, hiredAt: now }, { new: true })
  if (!job) throw ApiError.conflict('This job already has a hire')

  const bidder = await User.findById(bid.bidderId).select('pro proUntil')
  const { rate, fee, payout } = feeBreakdown(bid.amount, isProActive(bidder))
  bid.set({ status: 'accepted', decidedAt: now, settlement: { rate, fee, payout } })
  await bid.save()

  const losers = await JobBid.find({ jobId, status: 'pending', _id: { $ne: bid._id } }).select('bidderId')
  await JobBid.updateMany({ jobId, status: 'pending', _id: { $ne: bid._id } }, { status: 'declined', decidedAt: now })
  await Promise.all([
    notify({ userId: bid.bidderId, type: 'bid_accepted', jobId: job._id, text: `Your bid of US$${bid.amount.toLocaleString('en-US')} on “${job.title}” was accepted 🎉`, link: `/jobs/${job._id}` }),
    ...losers.map((l) => notify({ userId: l.bidderId, type: 'bid_declined', jobId: job._id, text: `“${job.title}” was awarded to another freelancer`, link: `/jobs/${job._id}` })),
  ])
  return { job, bid }
}

export async function declineBid(jobId, bidId, userId) {
  const job = await ownJob(jobId, userId)
  const bid = await JobBid.findOneAndUpdate({ _id: bidId, jobId, status: 'pending' }, { status: 'declined', decidedAt: new Date() }, { new: true })
  if (!bid) throw ApiError.notFound('Bid not found or no longer pending')
  await notify({ userId: bid.bidderId, type: 'bid_declined', jobId: job._id, text: `Your bid on “${job.title}” was declined`, link: `/jobs/${job._id}` })
  return bid
}

export async function myBids(userId) {
  return JobBid.find({ bidderId: userId }).sort({ createdAt: -1 }).populate('job')
}
