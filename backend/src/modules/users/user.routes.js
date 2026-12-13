import { Router } from 'express'
import { optionalAuth, requireAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok, noContent } from '../../utils/response.js'
import { assertObjectId, paginate } from '../../utils/helpers.js'
import * as svc from './user.service.js'
import * as v from './user.validation.js'

const r = Router()

// ---- Signed-in user ("me") ---------------------------------------------------------------------
r.get('/me', requireAuth, (req, res) => ok(res, req.user.toSelf()))

r.patch('/me', requireAuth, validate({ body: v.profileSchema }), async (req, res) =>
  ok(res, (await svc.updateProfile(req.user, req.body)).toSelf()),
)

r.post('/me/onboarding', requireAuth, validate({ body: v.profileSchema }), async (req, res) =>
  ok(res, (await svc.completeOnboarding(req.user, req.body)).toSelf()),
)

r.get('/me/settings', requireAuth, (req, res) => ok(res, req.user.settings))
r.patch('/me/settings', requireAuth, validate({ body: v.settingsSchema }), async (req, res) => ok(res, await svc.updateSettings(req.user, req.body)))

r.get('/me/saved-creatives', requireAuth, async (req, res) => ok(res, await svc.savedCreatives(req.user)))
r.post('/me/saved-creatives/:userId', requireAuth, async (req, res) =>
  ok(res, await svc.toggleSavedCreative(req.user, assertObjectId(req.params.userId, 'Creator'))),
)

r.delete('/me', requireAuth, validate({ body: v.deleteAccountSchema }), async (req, res) => {
  await svc.deleteAccount(req.userId, req.body.password)
  res.clearCookie('ch_rt', { path: '/api/auth' })
  noContent(res)
})

// ---- Public directory ---------------------------------------------------------------------------
// GET /api/users?q=&skill=&location=&available=&sort=popular|recent|name
r.get('/', validate({ query: v.listCreatorsQuery }), async (req, res) => {
  const { items, meta } = await svc.listCreators(req.query)
  ok(res, items, meta)
})

// GET /api/users/freelancers?q=&field=&skill=&country=&city=&minRate=&maxRate=&sort=
r.get('/freelancers', validate({ query: v.freelancersQuery }), async (req, res) => {
  const { items, meta } = await svc.listFreelancers(req.query)
  ok(res, items, meta)
})

// GET /api/users/follow-graph → [[followerId, followeeId], …] (lets the SPA compute follow counts
// and lists locally; capped, fine for this app's scale — use /:id/followers for large graphs)
r.get('/follow-graph', async (_req, res) => ok(res, await svc.followGraph()))

r.get('/:username', optionalAuth, async (req, res) => ok(res, await svc.getByUsername(req.params.username, req.userId)))

r.post('/:id/follow', requireAuth, async (req, res) => ok(res, await svc.follow(req.user, assertObjectId(req.params.id, 'Creator'))))
r.delete('/:id/follow', requireAuth, async (req, res) => ok(res, await svc.unfollow(req.user, assertObjectId(req.params.id, 'Creator'))))

r.get('/:id/followers', optionalAuth, async (req, res) => {
  const { items, meta } = await svc.followList(assertObjectId(req.params.id, 'Creator'), 'followers', paginate(req.query), req.userId)
  ok(res, items, meta)
})
r.get('/:id/following', optionalAuth, async (req, res) => {
  const { items, meta } = await svc.followList(assertObjectId(req.params.id, 'Creator'), 'following', paginate(req.query), req.userId)
  ok(res, items, meta)
})

export default r
