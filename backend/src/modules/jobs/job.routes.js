import { Router } from 'express'
import { optionalAuth, requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, created, noContent } from '../../utils/response.js'
import { assertObjectId } from '../../utils/helpers.js'
import * as svc from './job.service.js'
import * as v from './job.validation.js'

const r = Router()
const jobId = (req) => assertObjectId(req.params.id, 'Job')

// GET /api/jobs?type=freelance|full-time&q=&sort=best|recent|budget&workplace=Remote,Hybrid&field=branding,ui-ux&page=
r.get('/', optionalAuth, validate({ query: v.listJobsQuery }), async (req, res) => {
  const { items, meta } = await svc.list(req.query, req.user)
  ok(res, items, meta)
})

// The signed-in user's hiring activity
r.get('/mine/posted', requireAuth, async (req, res) => ok(res, await svc.postedBy(req.userId)))
r.get('/mine/saved', requireAuth, async (req, res) => ok(res, await svc.savedJobs(req.user)))
r.get('/mine/applications', requireAuth, async (req, res) => ok(res, await svc.myApplications(req.userId)))
r.get('/mine/bids', requireAuth, async (req, res) => ok(res, await svc.myBids(req.userId)))

r.patch('/applications/:appId', requireAuth, validate({ body: v.applicationStatusSchema }), async (req, res) =>
  ok(res, await svc.setApplicationStatus(assertObjectId(req.params.appId, 'Application'), req.userId, req.body.status)),
)

r.get('/:id', optionalAuth, async (req, res) => ok(res, await svc.get(jobId(req), req.user)))
r.post('/', requireAuth, validate({ body: v.createJobSchema }), async (req, res) => created(res, await svc.create(req.user, req.body)))
r.patch('/:id', requireAuth, validate({ body: v.updateJobSchema }), async (req, res) => ok(res, await svc.update(jobId(req), req.userId, req.body)))
r.delete('/:id', requireAuth, async (req, res) => {
  await svc.remove(jobId(req), req.userId)
  noContent(res)
})

r.post('/:id/save', requireAuth, async (req, res) => ok(res, await svc.toggleSave(req.user, jobId(req))))

// Applications
r.post('/:id/apply', requireAuth, validate({ body: v.applySchema }), async (req, res) => created(res, await svc.apply(jobId(req), req.user, req.body)))
r.delete('/:id/apply', requireAuth, async (req, res) => {
  await svc.withdraw(jobId(req), req.userId)
  noContent(res)
})
r.get('/:id/applications', requireAuth, async (req, res) => ok(res, await svc.applicationsFor(jobId(req), req.userId)))

// Bids (freelance reverse auction)
r.get('/:id/bids', requireAuth, async (req, res) => ok(res, await svc.bidsFor(jobId(req), req.userId)))
r.post('/:id/bids', requireAuth, validate({ body: v.bidSchema }), async (req, res) => created(res, await svc.placeBid(jobId(req), req.user, req.body)))
r.delete('/:id/bids', requireAuth, async (req, res) => {
  await svc.withdrawBid(jobId(req), req.userId)
  noContent(res)
})
r.post('/:id/bids/:bidId/accept', requireAuth, async (req, res) =>
  ok(res, await svc.acceptBid(jobId(req), assertObjectId(req.params.bidId, 'Bid'), req.userId)),
)
r.post('/:id/bids/:bidId/decline', requireAuth, async (req, res) =>
  ok(res, await svc.declineBid(jobId(req), assertObjectId(req.params.bidId, 'Bid'), req.userId)),
)

export default r
