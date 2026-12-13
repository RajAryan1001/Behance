import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, created, noContent } from '../../utils/response.js'
import { assertObjectId } from '../../utils/helpers.js'
import { FIELD_SLUGS } from '../projects/project.model.js'
import { REQUEST_STATUSES } from './service.model.js'
import * as svc from './service.service.js'

// ---- /api/services ---------------------------------------------------------------------------
export const servicesRouter = Router()

const listQuery = z.object({
  q: z.string().trim().max(100).optional(),
  field: z.string().optional().transform((s) => (s ? s.split(',').filter(Boolean) : [])),
  min: z.coerce.number().min(0).optional(),
  max: z.coerce.number().min(0).optional(),
  maxDays: z.coerce.number().int().min(1).optional(),
  owner: z.string().optional(),
  sort: z.enum(['recommended', 'price-low', 'price-high', 'rating', 'delivery', 'recent']).default('recommended'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
})

const serviceBody = z.object({
  title: z.string().trim().min(3).max(120),
  field: z.enum(FIELD_SLUGS),
  price: z.coerce.number().int().min(1),
  deliveryDays: z.coerce.number().int().min(1).max(365),
  revisions: z.coerce.number().int().min(0).max(20).optional(),
  cover: z.string().trim().max(2000).optional(),
  images: z.array(z.string().trim().max(2000)).max(10).optional(),
  description: z.string().trim().max(5000).optional(),
  includes: z.array(z.string().trim().min(1).max(120)).max(15).optional(),
})

const requestBody = z.object({
  message: z.string().trim().min(10, 'Add a short brief (10+ characters)').max(4000),
  budget: z.coerce.number().min(1).optional(),
  timeline: z.string().trim().max(80).optional(),
})

servicesRouter.get('/', validate({ query: listQuery }), async (req, res) => {
  if (req.query.owner) assertObjectId(req.query.owner, 'Creator')
  const { items, meta } = await svc.list(req.query)
  ok(res, items, meta)
})

servicesRouter.get('/requests/sent', requireAuth, async (req, res) => ok(res, await svc.sentRequests(req.userId)))
servicesRouter.get('/requests/received', requireAuth, async (req, res) => ok(res, await svc.receivedRequests(req.userId)))
servicesRouter.patch('/requests/:reqId', requireAuth, validate({ body: z.object({ status: z.enum(REQUEST_STATUSES) }) }), async (req, res) =>
  ok(res, await svc.setRequestStatus(assertObjectId(req.params.reqId, 'Request'), req.userId, req.body.status)),
)

servicesRouter.get('/:id', async (req, res) => ok(res, await svc.get(assertObjectId(req.params.id, 'Service'))))
servicesRouter.post('/', requireAuth, validate({ body: serviceBody }), async (req, res) => created(res, await svc.create(req.userId, req.body)))
servicesRouter.patch('/:id', requireAuth, validate({ body: serviceBody.partial().extend({ active: z.boolean().optional() }) }), async (req, res) =>
  ok(res, await svc.update(assertObjectId(req.params.id, 'Service'), req.userId, req.body)),
)
servicesRouter.delete('/:id', requireAuth, async (req, res) => {
  await svc.remove(assertObjectId(req.params.id, 'Service'), req.userId)
  noContent(res)
})
servicesRouter.post('/:id/request', requireAuth, validate({ body: requestBody }), async (req, res) =>
  created(res, await svc.request(assertObjectId(req.params.id, 'Service'), req.user, req.body)),
)

// ---- /api/hire (inquiries from the "Hire" button on a profile) ----------------------------------
export const hireRouter = Router()

const inquiryBody = z.object({
  creatorId: z.string(),
  projectType: z.string().trim().min(1).max(80),
  budget: z.string().trim().min(1).max(80),
  timeline: z.string().trim().min(1).max(80),
  message: z.string().trim().min(20, 'Add a little more detail (20+ characters)').max(4000),
})

hireRouter.post('/inquiries', requireAuth, validate({ body: inquiryBody }), async (req, res) => {
  assertObjectId(req.body.creatorId, 'Creator')
  created(res, await svc.sendInquiry(req.user, req.body))
})
hireRouter.get('/inquiries/sent', requireAuth, async (req, res) => ok(res, await svc.sentInquiries(req.userId)))
hireRouter.get('/inquiries/received', requireAuth, async (req, res) => ok(res, await svc.receivedInquiries(req.userId)))
