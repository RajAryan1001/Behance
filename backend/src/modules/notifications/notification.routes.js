import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, noContent } from '../../utils/response.js'
import { assertObjectId, paginate } from '../../utils/helpers.js'
import * as svc from './notification.service.js'

const r = Router()
r.use(requireAuth)

// GET /api/notifications?page=&limit=&unread=true
r.get('/', async (req, res) => {
  const { items, meta } = await svc.list(req.userId, paginate(req.query, { defaultLimit: 30 }), { unread: req.query.unread === 'true' })
  ok(res, items, meta)
})

r.get('/unread-count', async (req, res) => ok(res, { count: await svc.unreadCount(req.userId) }))

r.patch('/read-all', async (req, res) => {
  await svc.markAllRead(req.userId)
  ok(res, { message: 'All caught up' })
})

// Body { read: true|false } — omit to toggle
r.patch('/:id/read', validate({ body: z.object({ read: z.boolean().optional() }) }), async (req, res) =>
  ok(res, await svc.setRead(req.userId, assertObjectId(req.params.id, 'Notification'), req.body.read)),
)

r.delete('/:id', async (req, res) => {
  await svc.remove(req.userId, assertObjectId(req.params.id, 'Notification'))
  noContent(res)
})

r.delete('/', async (req, res) => {
  await svc.clear(req.userId)
  noContent(res)
})

export default r
