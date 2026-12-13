import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, created, noContent } from '../../utils/response.js'
import { COMMISSION_CATEGORIES } from './content.model.js'
import * as svc from './resource.service.js'

const r = Router()

// ---- Public content --------------------------------------------------------------------------
r.get('/', async (_req, res) => ok(res, await svc.overview()))
r.get('/articles', async (req, res) => ok(res, await svc.articles({ category: req.query.category })))
r.get('/articles/:slug', async (req, res) => ok(res, await svc.article(req.params.slug)))
r.get('/courses', async (_req, res) => ok(res, await svc.courses()))
r.get('/courses/:slug', async (req, res) => ok(res, await svc.course(req.params.slug)))
r.get('/live', async (_req, res) => ok(res, await svc.liveEvents()))
r.get('/live/:key', async (req, res) => ok(res, await svc.liveEvent(req.params.key)))
r.get('/events', async (_req, res) => ok(res, await svc.events()))
r.get(
  '/commissions',
  validate({ query: z.object({ category: z.enum(['all', ...COMMISSION_CATEGORIES]).optional(), status: z.enum(['open', 'filled']).optional() }) }),
  async (req, res) => ok(res, await svc.commissions(req.query)),
)
r.get('/commissions/:key', async (req, res) => ok(res, await svc.commission(req.params.key)))
r.get('/apprenticeship', async (_req, res) => ok(res, await svc.apprenticeship()))

// ---- Signed-in user's progress ------------------------------------------------------------------
r.get('/me', requireAuth, async (req, res) => ok(res, await svc.myState(req.user)))
r.post('/articles/:slug/save', requireAuth, async (req, res) => ok(res, await svc.toggleSaveArticle(req.userId, req.params.slug)))
r.post('/courses/:slug/complete', requireAuth, async (req, res) => ok(res, await svc.toggleCourseComplete(req.userId, req.params.slug)))
r.post('/events/:key/register', requireAuth, async (req, res) => ok(res, await svc.toggleEvent(req.userId, req.params.key)))
r.put('/quiz', requireAuth, validate({ body: z.object({ result: z.string().trim().max(80).nullable() }) }), async (req, res) =>
  ok(res, await svc.setQuizResult(req.userId, req.body.result)),
)
r.post('/community/toggle', requireAuth, async (req, res) => ok(res, await svc.toggleCommunity(req.userId)))
r.post('/payouts/toggle', requireAuth, async (req, res) => ok(res, await svc.togglePayouts(req.user)))

const mentorBody = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email(),
  discipline: z.string().trim().min(1).max(80),
  years: z.coerce.number().int().min(0).max(70),
  why: z.string().trim().min(1).max(2000),
})
const hostBody = z.object({
  company: z.string().trim().min(1).max(100),
  email: z.string().trim().email(),
  type: z.string().trim().min(1).max(60),
  role: z.string().trim().min(1).max(100),
})
r.put('/mentor', requireAuth, validate({ body: mentorBody }), async (req, res) => ok(res, await svc.setMentor(req.userId, req.body)))
r.delete('/mentor', requireAuth, async (req, res) => ok(res, await svc.setMentor(req.userId, null)))
r.put('/host', requireAuth, validate({ body: hostBody }), async (req, res) => ok(res, await svc.setHost(req.userId, req.body)))
r.delete('/host', requireAuth, async (req, res) => ok(res, await svc.setHost(req.userId, null)))

// Commissions
const commissionBody = z.object({
  portfolio: z.string().trim().min(1, 'Required').max(500),
  pitch: z.string().trim().min(40, 'At least 40 characters').max(4000),
  agree: z.literal(true, { errorMap: () => ({ message: 'Please confirm' }) }),
})
r.post('/commissions/:key/apply', requireAuth, validate({ body: commissionBody }), async (req, res) =>
  created(res, await svc.applyCommission(req.userId, req.params.key, req.body)),
)
r.delete('/commissions/:key/apply', requireAuth, async (req, res) => {
  await svc.withdrawCommission(req.userId, req.params.key)
  noContent(res)
})

// Apprenticeship
r.get('/apprenticeship/eligibility', requireAuth, async (req, res) => ok(res, await svc.eligibilityFor(req.user)))
r.post('/apprenticeship/apply', requireAuth, validate({ body: z.object({ positionId: z.string().min(1) }) }), async (req, res) =>
  created(res, await svc.applyApprenticeship(req.userId, req.body.positionId)),
)
r.delete('/apprenticeship/apply', requireAuth, async (req, res) => {
  await svc.withdrawApprenticeship(req.userId)
  noContent(res)
})

export default r
