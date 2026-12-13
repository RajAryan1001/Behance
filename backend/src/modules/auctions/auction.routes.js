import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, created } from '../../utils/response.js'
import { assertObjectId } from '../../utils/helpers.js'
import * as svc from './auction.service.js'

const r = Router()

const listQuery = z.object({
  status: z.enum(['live', 'ended', 'all']).default('all'),
  seller: z.string().optional(),
  sort: z.enum(['ending', 'newest', 'popular']).default('ending'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
})

const createBody = z.object({
  title: z.string().trim().min(3, 'Add a title').max(120),
  image: z.string().trim().max(2000).optional(),
  description: z.string().trim().max(3000).optional().default(''),
  startingBid: z.coerce.number().int('Whole dollars only').min(1),
  increment: z.coerce.number().int('Whole dollars only').min(1),
  durationHours: z.coerce.number().min(1, 'At least 1 hour').max(168, 'At most 7 days'),
  projectId: z.string().optional(),
})

r.get('/', validate({ query: listQuery }), async (req, res) => {
  if (req.query.seller) assertObjectId(req.query.seller, 'Seller')
  const { items, meta } = await svc.list(req.query)
  ok(res, items, meta)
})
r.get('/mine/selling', requireAuth, async (req, res) => ok(res, await svc.selling(req.userId)))
r.get('/mine/bidding', requireAuth, async (req, res) => ok(res, await svc.bidding(req.userId)))
r.get('/:id', async (req, res) => ok(res, await svc.get(assertObjectId(req.params.id, 'Auction'))))

r.post('/', requireAuth, validate({ body: createBody }), async (req, res) => {
  if (req.body.projectId) assertObjectId(req.body.projectId, 'Project')
  created(res, await svc.create(req.user, req.body))
})

r.post('/:id/bids', requireAuth, validate({ body: z.object({ amount: z.coerce.number() }) }), async (req, res) =>
  created(res, await svc.placeBid(assertObjectId(req.params.id, 'Auction'), req.user, req.body.amount)),
)

r.post('/:id/cancel', requireAuth, async (req, res) => ok(res, await svc.cancel(assertObjectId(req.params.id, 'Auction'), req.userId)))

export default r
