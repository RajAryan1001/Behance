import { Router } from 'express'
import { z } from 'zod'
import { optionalAuth, requireAuth, requireRole } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, created, noContent } from '../../utils/response.js'
import { assertObjectId, paginate } from '../../utils/helpers.js'
import * as svc from './project.service.js'
import * as v from './project.validation.js'

const r = Router()

// GET /api/projects?tab=for-you|best|featured|appreciated|viewed|recent&sort=&field=&tool=&tag=&location=&q=&page=&limit=
r.get('/', optionalAuth, validate({ query: v.listProjectsQuery }), async (req, res) => {
  const { items, meta } = await svc.list(req.query, req.userId)
  ok(res, items, meta)
})

r.get('/feed/following', requireAuth, async (req, res) => {
  const { items, meta } = await svc.followingFeed(req.userId, paginate(req.query))
  ok(res, items, meta)
})

// A creator's work. Owners may pass ?status=draft|published
r.get('/user/:userId', optionalAuth, validate({ query: z.object({ status: z.enum(['draft', 'published']).optional() }).passthrough() }), async (req, res) => {
  const { items, meta } = await svc.byUser(assertObjectId(req.params.userId, 'Creator'), req.userId, { status: req.query.status, ...paginate(req.query) })
  ok(res, items, meta)
})

r.get('/user/:userId/appreciated', optionalAuth, async (req, res) => {
  const { items, meta } = await svc.appreciatedBy(assertObjectId(req.params.userId, 'Creator'), req.userId, paginate(req.query))
  ok(res, items, meta)
})

r.get('/slug/:slug', optionalAuth, async (req, res) => ok(res, await svc.getBySlug(req.params.slug, req.userId)))

r.post('/slug/:slug/view', optionalAuth, async (req, res) =>
  ok(res, await svc.registerView(req.params.slug, { userId: req.userId, ip: req.ip, userAgent: req.get('user-agent') || '' })),
)

r.post('/', requireAuth, validate({ body: v.createProjectSchema }), async (req, res) => created(res, await svc.create(req.user, req.body)))

r.patch('/:id', requireAuth, validate({ body: v.updateProjectSchema }), async (req, res) =>
  ok(res, await svc.update(assertObjectId(req.params.id, 'Project'), req.user, req.body)),
)

r.delete('/:id', requireAuth, async (req, res) => {
  await svc.remove(assertObjectId(req.params.id, 'Project'), req.userId)
  noContent(res)
})

// Editorial flags (admin only)
r.patch('/:id/flags', requireAuth, requireRole('admin'), validate({ body: v.adminFlagsSchema }), async (req, res) =>
  ok(res, await svc.setFlags(assertObjectId(req.params.id, 'Project'), req.body)),
)

// Appreciate (like)
r.post('/:id/appreciate', requireAuth, async (req, res) => ok(res, await svc.appreciate(assertObjectId(req.params.id, 'Project'), req.user)))
r.delete('/:id/appreciate', requireAuth, async (req, res) => ok(res, await svc.unappreciate(assertObjectId(req.params.id, 'Project'), req.user)))

// Comments
r.get('/:id/comments', optionalAuth, async (req, res) => {
  const { items, meta } = await svc.comments(assertObjectId(req.params.id, 'Project'), req.userId, paginate(req.query, { defaultLimit: 50 }))
  ok(res, items, meta)
})
r.post('/:id/comments', requireAuth, validate({ body: v.commentSchema }), async (req, res) =>
  created(res, await svc.addComment(assertObjectId(req.params.id, 'Project'), req.user, req.body.text)),
)
r.delete('/comments/:commentId', requireAuth, async (req, res) => {
  await svc.deleteComment(assertObjectId(req.params.commentId, 'Comment'), req.userId)
  noContent(res)
})

export default r
