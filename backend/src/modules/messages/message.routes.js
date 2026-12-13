import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, created, noContent } from '../../utils/response.js'
import { assertObjectId } from '../../utils/helpers.js'
import * as svc from './message.service.js'

const r = Router()
r.use(requireAuth)

const text = z.string().trim().min(1, 'Write a message').max(5000)

r.get('/', async (req, res) => ok(res, await svc.list(req.user._id)))
r.get('/unread-count', async (req, res) => ok(res, { count: await svc.unreadTotal(req.user._id) }))

// Start (or reopen) a conversation: { participantId, text? }
r.post('/', validate({ body: z.object({ participantId: z.string(), text: text.optional() }) }), async (req, res) =>
  created(res, await svc.start(req.user, assertObjectId(req.body.participantId, 'Creator'), req.body.text)),
)

r.get('/:id/messages', validate({ query: z.object({ before: z.string().datetime().optional(), limit: z.coerce.number().int().min(1).max(100).optional() }) }), async (req, res) =>
  ok(res, await svc.messages(assertObjectId(req.params.id, 'Conversation'), req.user._id, req.query)),
)

r.post('/:id/messages', validate({ body: z.object({ text }) }), async (req, res) =>
  created(res, await svc.send(assertObjectId(req.params.id, 'Conversation'), req.user, req.body.text)),
)

r.patch('/:id/read', async (req, res) => ok(res, await svc.markRead(assertObjectId(req.params.id, 'Conversation'), req.user._id)))

r.delete('/:id', async (req, res) => {
  await svc.hide(assertObjectId(req.params.id, 'Conversation'), req.user._id)
  noContent(res)
})

export default r
