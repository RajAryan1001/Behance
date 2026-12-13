import { Router } from 'express'
import { z } from 'zod'
import { optionalAuth, requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, created, noContent } from '../../utils/response.js'
import { assertObjectId, paginate } from '../../utils/helpers.js'
import * as svc from './moodboard.service.js'

const r = Router()

const boardBody = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  description: z.string().trim().max(500).optional(),
  isPrivate: z.boolean().optional(),
  projectId: z.string().optional(),
})
const projectBody = z.object({ projectId: z.string().min(1) })

r.get('/mine', requireAuth, async (req, res) => ok(res, await svc.mine(req.userId)))
r.get('/community', async (req, res) => {
  const { items, meta } = await svc.community(paginate(req.query, { defaultLimit: 12 }))
  ok(res, items, meta)
})
r.get('/user/:userId', optionalAuth, async (req, res) => ok(res, await svc.byUser(assertObjectId(req.params.userId, 'Creator'), req.userId)))
r.get('/containing/:projectId', requireAuth, async (req, res) => ok(res, await svc.boardsContaining(req.userId, assertObjectId(req.params.projectId, 'Project'))))
r.get('/:id', optionalAuth, async (req, res) => ok(res, await svc.get(assertObjectId(req.params.id, 'Moodboard'), req.userId)))

r.post('/', requireAuth, validate({ body: boardBody }), async (req, res) => {
  if (req.body.projectId) assertObjectId(req.body.projectId, 'Project')
  created(res, await svc.create(req.userId, req.body))
})

r.patch('/:id', requireAuth, validate({ body: boardBody.omit({ projectId: true }).partial() }), async (req, res) =>
  ok(res, await svc.update(assertObjectId(req.params.id, 'Moodboard'), req.userId, req.body)),
)

r.delete('/:id', requireAuth, async (req, res) => {
  await svc.remove(assertObjectId(req.params.id, 'Moodboard'), req.userId)
  noContent(res)
})

// Toggle a project in/out of a board
r.post('/:id/projects', requireAuth, validate({ body: projectBody }), async (req, res) =>
  ok(res, await svc.toggleProject(assertObjectId(req.params.id, 'Moodboard'), req.userId, assertObjectId(req.body.projectId, 'Project'))),
)
r.delete('/:id/projects/:projectId', requireAuth, async (req, res) =>
  ok(res, await svc.removeProject(assertObjectId(req.params.id, 'Moodboard'), req.userId, assertObjectId(req.params.projectId, 'Project'))),
)

export default r
