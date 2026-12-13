// End-to-end check of every API module against a real MongoDB.
//
//   E2E_MONGODB_URI="mongodb://127.0.0.1:27017" npm run test:e2e
//
// Uses (and wipes) the database "creativehub_e2e" only — never your dev data. Skipped when
// E2E_MONGODB_URI is not set.
import { after, before, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import request from 'supertest'
import { io as ioClient } from 'socket.io-client'
import mongoose from '../../src/config/mongoose.js'
import { createApp } from '../../src/app.js'
import { initRealtime } from '../../src/realtime/socket.js'
import { seedDatabase } from '../../src/seed/seed.js'
import { settleEnded } from '../../src/modules/auctions/auction.service.js'
import { Auction } from '../../src/modules/auctions/auction.model.js'

const URI = process.env.E2E_MONGODB_URI
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64')

let app, server, base, seed
const T = {} // tokens by user
const S = {} // shared ids between steps

const login = async (email, password = seed.password) => {
  const res = await request(app).post('/api/auth/login').send({ email, password })
  assert.equal(res.status, 200, `login ${email}: ${res.body.message}`)
  return res.body.data
}
const as = (who) => ({
  get: (url) => request(app).get(url).set('Authorization', `Bearer ${T[who]}`),
  post: (url, body) => request(app).post(url).set('Authorization', `Bearer ${T[who]}`).send(body),
  put: (url, body) => request(app).put(url).set('Authorization', `Bearer ${T[who]}`).send(body),
  patch: (url, body) => request(app).patch(url).set('Authorization', `Bearer ${T[who]}`).send(body),
  delete: (url, body) => request(app).delete(url).set('Authorization', `Bearer ${T[who]}`).send(body),
})
const ok = (res, status = 200) => {
  assert.equal(res.status, status, `${res.req?.method} ${res.req?.path} → ${res.status} ${JSON.stringify(res.body).slice(0, 300)}`)
  return res.body.data
}
const fails = (res, status) => assert.equal(res.status, status, `${res.req?.method} ${res.req?.path} expected ${status}, got ${res.status} ${JSON.stringify(res.body).slice(0, 200)}`)
const unread = async (who) => ok(await as(who).get('/api/notifications/unread-count')).count
const latestNotification = async (who) => ok(await as(who).get('/api/notifications?limit=1'))[0]

describe('CreativeHub API (end to end)', { skip: !URI && 'set E2E_MONGODB_URI to run' }, () => {
  before(async () => {
    await mongoose.connect(URI, { dbName: 'creativehub_e2e', serverSelectionTimeoutMS: 10000 })
    seed = await seedDatabase({ quiet: true })
    app = createApp()
    server = http.createServer(app)
    initRealtime(server)
    await new Promise((r) => server.listen(0, r))
    base = `http://127.0.0.1:${server.address().port}`
    for (const [k, email] of [['alex', 'alex@creativehub.demo'], ['mira', 'mira-solberg@creativehub.demo'], ['kenji', 'kenji-arata@creativehub.demo'], ['admin', 'admin@creativehub.demo']]) {
      const d = await login(email)
      T[k] = d.accessToken
      S[`${k}Id`] = d.user.id
    }
  })

  after(async () => {
    server?.close()
    await mongoose.disconnect()
  })

  // ---- Health & meta -----------------------------------------------------------------------
  test('health reports the database as up; meta lists taxonomies', async () => {
    assert.equal(ok(await request(app).get('/api/health')).db, 'up')
    const meta = ok(await request(app).get('/api/meta'))
    assert.equal(meta.fields.length, 13)
  })

  // ---- Auth --------------------------------------------------------------------------------
  test('register → duplicate → login → me', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'E2E Tester', email: 'e2e@example.com', password: 'longpassword1' })
    const data = ok(res, 201)
    assert.ok(data.accessToken)
    assert.equal(data.user.email, 'e2e@example.com')
    assert.ok(!('password' in data.user))
    assert.match(res.headers['set-cookie'].join(';'), /ch_rt=.*HttpOnly/i)
    fails(await request(app).post('/api/auth/register').send({ name: 'E2E Tester', email: 'e2e@example.com', password: 'longpassword1' }), 409)
    fails(await request(app).post('/api/auth/login').send({ email: 'e2e@example.com', password: 'wrong-password' }), 401)
    T.e2e = (await login('e2e@example.com', 'longpassword1')).accessToken
    const me = ok(await as('e2e').get('/api/auth/me')).user
    assert.equal(me.name, 'E2E Tester')
    assert.equal(me.onboardingDone, false)
    // welcome notification
    assert.equal((await latestNotification('e2e')).type, 'custom')
  })

  test('refresh rotates the cookie and detects reuse of an old one', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'e2e@example.com', password: 'longpassword1' })
    const cookie1 = res.headers['set-cookie'][0].split(';')[0]
    const r2 = await request(app).post('/api/auth/refresh').set('Cookie', cookie1)
    ok(r2)
    const cookie2 = r2.headers['set-cookie'][0].split(';')[0]
    assert.notEqual(cookie1, cookie2)
    fails(await request(app).post('/api/auth/refresh').set('Cookie', cookie1), 401) // replay
    fails(await request(app).post('/api/auth/refresh').set('Cookie', cookie2), 401) // whole family revoked
    // mobile clients get the refresh token in the body
    const m = ok(await request(app).post('/api/auth/login').set('X-Client', 'mobile').send({ email: 'e2e@example.com', password: 'longpassword1' }))
    assert.ok(m.refreshToken)
    ok(await request(app).post('/api/auth/refresh').send({ refreshToken: m.refreshToken }))
  })

  test('forgot password returns the OTP on localhost; reset works; old password stops working', async () => {
    const unknown = ok(await request(app).post('/api/auth/forgot-password').send({ email: 'nobody@example.com' }))
    assert.equal(unknown.devOtp, undefined)
    const { devOtp } = ok(await request(app).post('/api/auth/forgot-password').send({ email: 'e2e@example.com' }))
    assert.match(devOtp, /^\d{6}$/)
    const wrong = devOtp === '000000' ? '111111' : '000000'
    fails(await request(app).post('/api/auth/verify-reset-otp').send({ email: 'e2e@example.com', otp: wrong }), 400)
    ok(await request(app).post('/api/auth/verify-reset-otp').send({ email: 'e2e@example.com', otp: devOtp }))
    ok(await request(app).post('/api/auth/reset-password').send({ email: 'e2e@example.com', otp: devOtp, password: 'brand-new-pass' }))
    fails(await request(app).post('/api/auth/reset-password').send({ email: 'e2e@example.com', otp: devOtp, password: 'another-pass1' }), 400) // code used up
    fails(await request(app).post('/api/auth/login').send({ email: 'e2e@example.com', password: 'longpassword1' }), 401)
    T.e2e = (await login('e2e@example.com', 'brand-new-pass')).accessToken
  })

  test('change password keeps this device signed in', async () => {
    fails(await as('e2e').post('/api/auth/change-password', { currentPassword: 'nope', newPassword: 'whatever123' }), 400)
    const d = ok(await as('e2e').post('/api/auth/change-password', { currentPassword: 'brand-new-pass', newPassword: 'final-pass-123' }))
    T.e2e = d.accessToken
    ok(await as('e2e').get('/api/auth/me'))
  })

  // ---- Users ---------------------------------------------------------------------------------
  test('profiles, onboarding, settings', async () => {
    const list = ok(await request(app).get('/api/users?limit=100'))
    assert.ok(list.length >= 25)
    assert.ok(list.every((u) => !('email' in u) && !('password' in u)))
    const alex = ok(await as('alex').get('/api/users/alex-rivera'))
    assert.equal(alex.isMe, true)
    fails(await as('e2e').patch('/api/users/me', { username: 'mira-solberg' }), 409)
    const me = ok(await as('e2e').post('/api/users/me/onboarding', { username: 'e2e-tester', location: 'Pune, India', bio: 'Testing', skills: ['Branding'] }))
    assert.equal(me.onboardingDone, true)
    assert.equal(me.username, 'e2e-tester')
    const settings = ok(await as('e2e').patch('/api/users/me/settings', { theme: 'dark', notifyOnFollow: false }))
    assert.equal(settings.theme, 'dark')
    fails(await request(app).get('/api/users/does-not-exist'), 404)
  })

  test('follow / unfollow keeps counters and notifies', async () => {
    const before = ok(await request(app).get('/api/users/mira-solberg')).followersCount
    const n0 = await unread('mira')
    assert.equal(ok(await as('kenji').post(`/api/users/${S.miraId}/follow`)).following, true)
    ok(await as('kenji').post(`/api/users/${S.miraId}/follow`)) // idempotent
    assert.equal(ok(await request(app).get('/api/users/mira-solberg')).followersCount, before + 1)
    assert.equal(await unread('mira'), n0 + 1)
    assert.equal((await latestNotification('mira')).type, 'follow')
    const followers = ok(await as('mira').get(`/api/users/${S.miraId}/followers?limit=100`))
    assert.ok(followers.some((u) => u.id === S.kenjiId))
    ok(await as('kenji').delete(`/api/users/${S.miraId}/follow`))
    assert.equal(ok(await request(app).get('/api/users/mira-solberg')).followersCount, before)
    fails(await as('kenji').post(`/api/users/${S.kenjiId}/follow`), 400)
    const graph = ok(await request(app).get('/api/users/follow-graph'))
    assert.ok(Array.isArray(graph) && graph.length > 50)
    // follow muted by settings → no notification
    const n1 = await unread('e2e')
    const e2eId = ok(await as('e2e').get('/api/users/me')).id
    ok(await as('alex').post(`/api/users/${e2eId}/follow`))
    assert.equal(await unread('e2e'), n1)
  })

  test('freelancers and saved creatives', async () => {
    const list = ok(await request(app).get('/api/users/freelancers?field=branding'))
    assert.ok(list.length > 0 && list.every((u) => u.availableForHire))
    assert.ok(list.some((u) => u.work.length > 0))
    const byCity = ok(await request(app).get('/api/users/freelancers?city=Oslo&country=Norway'))
    assert.ok(byCity.every((u) => u.location === 'Oslo, Norway'))
    assert.equal(ok(await as('alex').post(`/api/users/me/saved-creatives/${S.miraId}`)).saved, true)
    assert.ok(ok(await as('alex').get('/api/users/me/saved-creatives')).some((u) => u.id === S.miraId))
    assert.equal(ok(await as('alex').post(`/api/users/me/saved-creatives/${S.miraId}`)).saved, false)
  })

  // ---- Uploads -----------------------------------------------------------------------------------
  test('image upload is stored and served', async () => {
    const res = await request(app).post('/api/uploads/images').set('Authorization', `Bearer ${T.alex}`).attach('images', PNG, 'dot.png')
    const [file] = ok(res, 201)
    assert.match(file.url, /\/uploads\/.+\.png$/)
    S.imageUrl = file.url
    const path = new URL(file.url).pathname
    assert.equal((await request(app).get(path)).status, 200)
    fails(await request(app).post('/api/uploads/images').set('Authorization', `Bearer ${T.alex}`).attach('images', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' }), 400)
  })

  // ---- Projects ------------------------------------------------------------------------------------
  test('discover lists, filters and sorts', async () => {
    const { body } = await request(app).get('/api/projects?limit=10')
    assert.equal(body.data.length, 10)
    assert.ok(body.meta.total >= 78)
    const featured = ok(await request(app).get('/api/projects?tab=featured&limit=60'))
    assert.ok(featured.length > 0 && featured.every((p) => p.featured))
    const branding = ok(await request(app).get('/api/projects?field=branding'))
    assert.ok(branding.every((p) => p.field === 'branding'))
    const viewed = ok(await request(app).get('/api/projects?sort=viewed&limit=5'))
    assert.ok(viewed[0].views >= viewed[4].views)
    const q = ok(await request(app).get('/api/projects?q=poster'))
    assert.ok(q.length > 0)
    assert.ok(ok(await as('alex').get('/api/projects?limit=5')).every((p) => typeof p.appreciatedByMe === 'boolean'))
    assert.ok(Array.isArray(ok(await as('alex').get('/api/projects/feed/following'))))
    fails(await request(app).get('/api/projects?tab=nope'), 400)
  })

  test('create, publish, view, update and delete a project', async () => {
    const draft = ok(await as('alex').post('/api/projects', { title: 'E2E Draft' }), 201)
    assert.equal(draft.status, 'draft')
    assert.equal(draft.field, 'graphic-design')
    fails(await as('alex').post('/api/projects', { title: 'No images', status: 'published', field: 'branding' }), 400)
    fails(await as('alex').patch(`/api/projects/${draft.id}`, { status: 'published' }), 400)
    // others can't see a draft
    fails(await as('mira').get(`/api/projects/slug/${draft.slug}`), 404)
    ok(await as('alex').get(`/api/projects/slug/${draft.slug}`))

    const p = ok(await as('alex').post('/api/projects', { title: 'E2E Poster', field: 'branding', status: 'published', images: [{ url: S.imageUrl, caption: 'one' }], tags: ['poster'], tools: ['Figma'], coOwnerIds: [S.kenjiId] }), 201)
    assert.equal(p.cover, S.imageUrl)
    assert.ok(p.publishedAt)
    assert.deepEqual(p.coOwnerIds, [S.kenjiId])
    S.project = p
    // published notification for myself
    assert.equal((await latestNotification('alex')).type, 'published')

    // views: once per viewer per day; owner's own views don't count
    assert.equal(ok(await as('mira').post(`/api/projects/slug/${p.slug}/view`)).counted, true)
    assert.equal(ok(await as('mira').post(`/api/projects/slug/${p.slug}/view`)).counted, false)
    assert.equal(ok(await as('alex').post(`/api/projects/slug/${p.slug}/view`)).counted, false)

    const renamed = ok(await as('alex').patch(`/api/projects/${p.id}`, { title: 'E2E Poster Renamed' }))
    assert.notEqual(renamed.slug, p.slug)
    S.project = renamed
    fails(await as('mira').patch(`/api/projects/${p.id}`, { title: 'hack' }), 403)
    fails(await as('mira').delete(`/api/projects/${draft.id}`), 403)
    const mine = ok(await as('alex').get(`/api/projects/user/${S.alexId}?status=draft`))
    assert.ok(mine.some((x) => x.id === draft.id))
    const theirs = ok(await as('mira').get(`/api/projects/user/${S.alexId}`))
    assert.ok(!theirs.some((x) => x.id === draft.id))
    fails(await as('alex').delete(`/api/projects/${draft.id}`), 204)
  })

  test('appreciations and comments', async () => {
    const p = S.project
    const n0 = await unread('alex')
    const a1 = ok(await as('mira').post(`/api/projects/${p.id}/appreciate`))
    assert.equal(a1.appreciations, 1)
    ok(await as('mira').post(`/api/projects/${p.id}/appreciate`)) // idempotent
    assert.equal(ok(await as('mira').get(`/api/projects/slug/${p.slug}`)).appreciatedByMe, true)
    assert.equal(await unread('alex'), n0 + 1)
    assert.ok(ok(await request(app).get(`/api/projects/user/${S.miraId}/appreciated`)).some((x) => x.id === p.id))
    assert.equal(ok(await as('mira').delete(`/api/projects/${p.id}/appreciate`)).appreciations, 0)

    const c = ok(await as('kenji').post(`/api/projects/${p.id}/comments`, { text: 'Lovely grid!' }), 201)
    assert.equal(c.user.username, 'kenji-arata')
    assert.equal((await latestNotification('alex')).type, 'comment')
    const list = ok(await request(app).get(`/api/projects/${p.id}/comments`))
    assert.equal(list[0].text, 'Lovely grid!')
    assert.equal(ok(await request(app).get(`/api/projects/slug/${p.slug}`)).commentsCount, 1)
    fails(await as('mira').delete(`/api/projects/comments/${c.id}`), 403)
    fails(await as('alex').delete(`/api/projects/comments/${c.id}`), 204) // project owner may delete
    assert.equal(ok(await request(app).get(`/api/projects/slug/${p.slug}`)).commentsCount, 0)
    fails(await as('kenji').post(`/api/projects/${p.id}/comments`, { text: '   ' }), 400)
  })

  test('admin can feature a project; users cannot', async () => {
    fails(await as('alex').patch(`/api/projects/${S.project.id}/flags`, { featured: true }), 403)
    assert.equal(ok(await as('admin').patch(`/api/projects/${S.project.id}/flags`, { featured: true })).featured, true)
    assert.equal((await latestNotification('alex')).type, 'featured')
  })

  // ---- Moodboards ----------------------------------------------------------------------------------
  test('moodboards: create, toggle, privacy, delete', async () => {
    const b = ok(await as('mira').post('/api/moodboards', { name: 'E2E board', isPrivate: true, projectId: S.project.id }), 201)
    assert.deepEqual(b.projectIds, [S.project.id])
    fails(await as('kenji').get(`/api/moodboards/${b.id}`), 404) // private
    ok(await as('mira').get(`/api/moodboards/${b.id}`))
    assert.deepEqual(ok(await as('mira').get(`/api/moodboards/containing/${S.project.id}`)), [b.id])
    assert.equal(ok(await as('mira').post(`/api/moodboards/${b.id}/projects`, { projectId: S.project.id })).saved, false)
    assert.equal(ok(await as('mira').post(`/api/moodboards/${b.id}/projects`, { projectId: S.project.id })).saved, true)
    assert.equal(ok(await as('mira').get(`/api/projects/slug/${S.project.slug}`)).savedByMe, true)
    const pub = ok(await as('mira').patch(`/api/moodboards/${b.id}`, { isPrivate: false, name: 'Renamed' }))
    assert.equal(pub.name, 'Renamed')
    const seen = ok(await as('kenji').get(`/api/moodboards/${b.id}`))
    assert.equal(seen.projects.length, 1)
    fails(await as('kenji').patch(`/api/moodboards/${b.id}`, { name: 'x' }), 404)
    assert.ok(ok(await as('mira').get('/api/moodboards/mine')).some((x) => x.id === b.id))
    assert.ok(ok(await request(app).get('/api/moodboards/community')).length > 0)
    fails(await as('mira').delete(`/api/moodboards/${b.id}`), 204)
  })

  // ---- Messages (+ realtime) ------------------------------------------------------------------------
  test('conversations, unread counts and realtime delivery', async () => {
    const socket = ioClient(base, { auth: { token: T.mira }, transports: ['websocket'] })
    await new Promise((resolve, reject) => {
      socket.on('connect', resolve)
      socket.on('connect_error', reject)
    })
    const gotMessage = new Promise((resolve) => socket.on('message:new', resolve))
    const gotNotification = new Promise((resolve) => socket.on('notification:new', resolve))

    const conv = ok(await as('alex').post('/api/conversations', { participantId: S.miraId, text: 'Hi Mira — e2e hello' }), 201)
    assert.equal(conv.participantId, S.miraId)
    const evt = await Promise.race([gotMessage, new Promise((_, r) => setTimeout(() => r(new Error('no realtime message')), 3000))])
    assert.equal(evt.message.text, 'Hi Mira — e2e hello')
    const n = await Promise.race([gotNotification, new Promise((_, r) => setTimeout(() => r(new Error('no realtime notification')), 3000))])
    assert.equal(n.type, 'message')
    socket.close()

    // same pair → same conversation
    assert.equal(ok(await as('mira').post('/api/conversations', { participantId: S.alexId }), 201).id, conv.id)
    assert.ok(ok(await as('mira').get('/api/conversations/unread-count')).count >= 1)
    const thread = ok(await as('mira').get(`/api/conversations/${conv.id}/messages`))
    assert.equal(thread.messages.at(-1).text, 'Hi Mira — e2e hello')
    ok(await as('mira').post(`/api/conversations/${conv.id}/messages`, { text: 'Hey Alex!' }), 201)
    ok(await as('mira').patch(`/api/conversations/${conv.id}/read`))
    const inbox = ok(await as('mira').get('/api/conversations'))
    assert.equal(inbox.find((c) => c.id === conv.id).unread, 0)
    fails(await as('kenji').get(`/api/conversations/${conv.id}/messages`), 404)
    fails(await as('alex').post('/api/conversations', { participantId: S.alexId, text: 'me' }), 400)
    // hide, then a new message brings it back
    fails(await as('alex').delete(`/api/conversations/${conv.id}`), 204)
    assert.ok(!ok(await as('alex').get('/api/conversations')).some((c) => c.id === conv.id))
    ok(await as('mira').post(`/api/conversations/${conv.id}/messages`, { text: 'ping' }), 201)
    assert.ok(ok(await as('alex').get('/api/conversations')).some((c) => c.id === conv.id))
  })

  // ---- Notifications ---------------------------------------------------------------------------------
  test('notifications: read, toggle, read-all, delete, clear', async () => {
    const { body } = await as('alex').get('/api/notifications?limit=50')
    assert.ok(body.meta.unreadCount > 0)
    const first = body.data[0]
    assert.equal(ok(await as('alex').patch(`/api/notifications/${first.id}/read`, { read: true })).read, true)
    assert.equal(ok(await as('alex').patch(`/api/notifications/${first.id}/read`, {})).read, false)
    fails(await as('mira').patch(`/api/notifications/${first.id}/read`, {}), 404)
    ok(await as('alex').patch('/api/notifications/read-all'))
    assert.equal(await unread('alex'), 0)
    fails(await as('alex').delete(`/api/notifications/${first.id}`), 204)
    fails(await as('e2e').delete('/api/notifications'), 204)
    assert.equal(ok(await as('e2e').get('/api/notifications')).length, 0)
  })

  // ---- Jobs ---------------------------------------------------------------------------------------------
  test('job board browse and detail', async () => {
    const freelance = ok(await request(app).get('/api/jobs?type=freelance&limit=100'))
    assert.ok(freelance.length > 0 && freelance.every((j) => j.type === 'Freelance'))
    assert.match(freelance[0].budget, /^US\$ /)
    const remote = ok(await request(app).get('/api/jobs?workplace=Remote,Hybrid&field=branding,ui-ux'))
    assert.ok(remote.every((j) => ['Remote', 'Hybrid'].includes(j.workplace) && ['branding', 'ui-ux'].includes(j.field)))
    const budget = ok(await request(app).get('/api/jobs?sort=budget&type=freelance'))
    assert.ok((budget[0].budgetMax || 0) >= (budget.at(-1).budgetMax || 0))
    ok(await as('alex').get('/api/jobs?sort=best'))
    const detail = ok(await as('alex').get(`/api/jobs/${freelance[0].id}`))
    assert.ok(Array.isArray(detail.similar))
    assert.equal(detail.savedByMe, false)
    assert.equal(ok(await as('alex').post(`/api/jobs/${detail.id}/save`)).saved, true)
    assert.ok(ok(await as('alex').get('/api/jobs/mine/saved')).some((j) => j.id === detail.id))
    ok(await as('alex').post(`/api/jobs/${detail.id}/save`))
  })

  test('post a job, apply, review applications', async () => {
    fails(await as('alex').post('/api/jobs', { title: 'Logo', company: 'E2E Co', field: 'branding', type: 'Freelance', description: 'x'.repeat(40) }), 400)
    fails(await as('alex').post('/api/jobs', { title: 'Designer', company: 'E2E Co', field: 'branding', type: 'Full-Time', description: 'x'.repeat(40) }), 400)
    const job = ok(await as('alex').post('/api/jobs', {
      title: 'E2E Logo Design', company: 'E2E Co', field: 'branding', type: 'Freelance', workplace: 'Remote',
      budgetMin: 500, budgetMax: 1000, description: 'We need a logo for a small coffee brand, quick turnaround.',
      responsibilities: 'Logo\nWordmark', requirements: ['Portfolio'],
    }), 201)
    assert.equal(job.location, 'Remote')
    assert.deepEqual(job.responsibilities, ['Logo', 'Wordmark'])
    S.job = job
    fails(await as('alex').post(`/api/jobs/${job.id}/apply`, { name: 'A', email: 'a@b.co', portfolio: 'x', note: 'n'.repeat(40) }), 400) // own job
    fails(await as('kenji').post(`/api/jobs/${job.id}/apply`, { name: 'Kenji', email: 'k@x.io', portfolio: 'site', note: 'too short' }), 400)
    const app1 = ok(await as('kenji').post(`/api/jobs/${job.id}/apply`, { name: 'Kenji', email: 'k@x.io', portfolio: 'kenji.design', note: 'I would love to work on this logo project with you.' }), 201)
    ok(await as('kenji').post(`/api/jobs/${job.id}/apply`, { name: 'Kenji', email: 'k@x.io', portfolio: 'kenji.design', note: 'Updated note: I would love to work on this logo.' }), 201)
    assert.equal(ok(await request(app).get(`/api/jobs/${job.id}`)).applicants, 1)
    assert.equal(ok(await as('kenji').get(`/api/jobs/${job.id}`)).myApplication.status, 'Submitted')
    fails(await as('mira').get(`/api/jobs/${job.id}/applications`), 403)
    const apps = ok(await as('alex').get(`/api/jobs/${job.id}/applications`))
    assert.equal(apps.length, 1)
    assert.equal(ok(await as('alex').patch(`/api/jobs/applications/${app1.id}`, { status: 'Shortlisted' })).status, 'Shortlisted')
    assert.equal((await latestNotification('kenji')).type, 'application_status')
    assert.ok(ok(await as('kenji').get('/api/jobs/mine/applications')).some((a) => a.jobId === job.id))
    fails(await as('kenji').delete(`/api/jobs/${job.id}/apply`), 204)
    assert.equal(ok(await request(app).get(`/api/jobs/${job.id}`)).applicants, 0)
    assert.ok(ok(await as('alex').get('/api/jobs/mine/posted')).some((j) => j.id === job.id))
  })

  test('freelance bidding: one bid each, accept one, fee frozen', async () => {
    const job = S.job
    fails(await as('alex').post(`/api/jobs/${job.id}/bids`, { amount: 600, days: 5, note: 'my own job bid attempt' }), 400)
    fails(await as('kenji').post(`/api/jobs/${job.id}/bids`, { amount: 99999, days: 5, note: 'way too expensive bid here' }), 400)
    fails(await as('kenji').post(`/api/jobs/${job.id}/bids`, { amount: 600, days: 500, note: 'too many days for this' }), 400)
    ok(await as('kenji').post(`/api/jobs/${job.id}/bids`, { amount: 900, days: 7, note: 'First offer — two concepts included.' }), 201)
    const kb = ok(await as('kenji').post(`/api/jobs/${job.id}/bids`, { amount: 800, days: 7, note: 'Updated offer — two concepts included.' }), 201)
    const mb = ok(await as('mira').post(`/api/jobs/${job.id}/bids`, { amount: 950, days: 10, note: 'Three routes and a style sheet.' }), 201)
    assert.equal(ok(await request(app).get(`/api/jobs/${job.id}`)).bidsCount, 2)
    const all = ok(await as('alex').get(`/api/jobs/${job.id}/bids`))
    assert.deepEqual(all.map((b) => b.amount), [800, 950]) // lowest first, rebid replaced
    assert.equal(ok(await as('kenji').get(`/api/jobs/${job.id}/bids`)).length, 1)
    fails(await as('mira').post(`/api/jobs/${job.id}/bids/${kb.id}/accept`), 403)

    const { job: hired, bid } = ok(await as('alex').post(`/api/jobs/${job.id}/bids/${kb.id}/accept`))
    assert.equal(hired.status, 'hired')
    assert.equal(bid.status, 'accepted')
    assert.equal(bid.settlement.fee, 240) // 30% of 800, Kenji is not Pro
    assert.equal(bid.settlement.payout, 560)
    const after = ok(await as('alex').get(`/api/jobs/${job.id}/bids`))
    assert.equal(after.find((b) => b.id === mb.id).status, 'declined')
    fails(await as('alex').post(`/api/jobs/${job.id}/bids/${mb.id}/accept`), 404)
    fails(await as('mira').post(`/api/jobs/${job.id}/bids`, { amount: 700, days: 5, note: 'Can I still bid on this one?' }), 400)
    assert.equal((await latestNotification('kenji')).type, 'bid_accepted')
    assert.ok(ok(await as('kenji').get('/api/jobs/mine/bids')).some((b) => b.id === kb.id && b.status === 'accepted'))
    fails(await as('alex').delete(`/api/jobs/${job.id}`), 400) // hired jobs can't be deleted
    const sales = ok(await as('kenji').get('/api/marketplace/sales'))
    assert.ok(sales.sales.some((s) => s.kind === 'job' && s.amount === 800 && s.fee === 240))
  })

  test('job owner can close and delete an un-hired job', async () => {
    const j = ok(await as('alex').post('/api/jobs', { title: 'E2E Temp Job', company: 'E2E Co', field: 'ui-ux', type: 'Full-Time', salary: '$50k', description: 'Temporary job for the end-to-end test suite.' }), 201)
    assert.equal(j.budget, '$50k')
    assert.equal(ok(await as('alex').patch(`/api/jobs/${j.id}`, { status: 'closed' })).status, 'closed')
    fails(await as('kenji').post(`/api/jobs/${j.id}/apply`, { name: 'K', email: 'k@x.io', portfolio: 'p', note: 'n'.repeat(40) }), 400)
    fails(await as('mira').delete(`/api/jobs/${j.id}`), 403)
    fails(await as('alex').delete(`/api/jobs/${j.id}`), 204)
    fails(await request(app).get(`/api/jobs/${j.id}`), 404)
  })

  // ---- Services, requests, inquiries -------------------------------------------------------------------
  test('services: browse, create, request, status flow', async () => {
    const list = ok(await request(app).get('/api/services?sort=price-low&limit=100'))
    assert.ok(list[0].price <= list.at(-1).price)
    const filtered = ok(await request(app).get('/api/services?field=branding&max=800'))
    assert.ok(filtered.every((s) => s.field === 'branding' && s.price <= 800))
    const svc = ok(await as('alex').post('/api/services', { title: 'E2E Logo Package', field: 'branding', price: 300, deliveryDays: 5, includes: ['Logo'] }), 201)
    const detail = ok(await request(app).get(`/api/services/${svc.id}`))
    assert.equal(detail.owner.username, 'alex-rivera')
    fails(await as('alex').post(`/api/services/${svc.id}/request`, { message: 'Buying my own service' }), 400)
    fails(await as('mira').post(`/api/services/${svc.id}/request`, { message: 'short' }), 400)
    const req = ok(await as('mira').post(`/api/services/${svc.id}/request`, { message: 'Need a logo for a bakery, two weeks.' }), 201)
    assert.ok(req.conversationId)
    fails(await as('mira').post(`/api/services/${svc.id}/request`, { message: 'Another request for the same thing' }), 409)
    assert.ok(ok(await as('alex').get('/api/services/requests/received')).some((r) => r.id === req.id))
    assert.ok(ok(await as('mira').get('/api/services/requests/sent')).some((r) => r.id === req.id))
    fails(await as('mira').patch(`/api/services/requests/${req.id}`, { status: 'Accepted' }), 400) // buyer can't accept
    ok(await as('alex').patch(`/api/services/requests/${req.id}`, { status: 'Accepted' }))
    ok(await as('alex').patch(`/api/services/requests/${req.id}`, { status: 'Completed' }))
    assert.equal(ok(await request(app).get(`/api/services/${svc.id}`)).ordersCount, 1)
    fails(await as('mira').patch(`/api/services/${svc.id}`, { price: 1 }), 404)
    fails(await as('alex').delete(`/api/services/${svc.id}`), 204)
    fails(await request(app).get(`/api/services/${svc.id}`), 404)
  })

  test('hire inquiry opens a conversation', async () => {
    fails(await as('alex').post('/api/hire/inquiries', { creatorId: S.miraId, projectType: 'Logo', budget: '$1k', timeline: '2 weeks', message: 'short' }), 400)
    const { inquiry, conversationId } = ok(await as('alex').post('/api/hire/inquiries', { creatorId: S.miraId, projectType: 'Logo', budget: '$1k', timeline: '2 weeks', message: 'We would love a new logo for our studio.' }), 201)
    assert.ok(conversationId)
    assert.ok(ok(await as('alex').get('/api/hire/inquiries/sent')).some((q) => q.id === inquiry.id))
    assert.ok(ok(await as('mira').get('/api/hire/inquiries/received')).some((q) => q.id === inquiry.id))
    const thread = ok(await as('mira').get(`/api/conversations/${conversationId}/messages`))
    assert.match(thread.messages.at(-1).text, /^Hire inquiry/)
  })

  // ---- Auctions ------------------------------------------------------------------------------------------
  test('auctions: create, bid rules, outbid, cancel', async () => {
    const live = ok(await request(app).get('/api/auctions?status=live'))
    assert.ok(live.length > 0 && live.every((a) => a.status === 'live'))
    fails(await as('alex').post('/api/auctions', { title: 'No image', startingBid: 10, increment: 5, durationHours: 1 }), 400)
    const a = ok(await as('alex').post('/api/auctions', { title: 'E2E Print', image: S.imageUrl, startingBid: 100, increment: 10, durationHours: 24 }), 201)
    assert.equal(a.minNextBid, 100)
    fails(await as('alex').post(`/api/auctions/${a.id}/bids`, { amount: 200 }), 400) // seller
    fails(await as('mira').post(`/api/auctions/${a.id}/bids`, { amount: 90 }), 400) // below start
    fails(await as('mira').post(`/api/auctions/${a.id}/bids`, { amount: 100.5 }), 400) // cents
    assert.equal(ok(await as('mira').post(`/api/auctions/${a.id}/bids`, { amount: 100 }), 201).currentPrice, 100)
    fails(await as('mira').post(`/api/auctions/${a.id}/bids`, { amount: 120 }), 400) // already leading
    fails(await as('kenji').post(`/api/auctions/${a.id}/bids`, { amount: 105 }), 400) // below increment
    const after = ok(await as('kenji').post(`/api/auctions/${a.id}/bids`, { amount: 110 }), 201)
    assert.equal(after.bidsCount, 2)
    assert.equal((await latestNotification('mira')).type, 'outbid')
    assert.ok(ok(await as('mira').get('/api/auctions/mine/bidding')).some((x) => x.id === a.id && x.leading === false))
    fails(await as('alex').post(`/api/auctions/${a.id}/cancel`), 400) // has bids
    S.auction = a
    const b = ok(await as('alex').post('/api/auctions', { title: 'E2E Cancel Me', image: S.imageUrl, startingBid: 50, increment: 5, durationHours: 1 }), 201)
    fails(await as('mira').post(`/api/auctions/${b.id}/cancel`), 403)
    assert.equal(ok(await as('alex').post(`/api/auctions/${b.id}/cancel`)).status, 'cancelled')
    fails(await as('mira').post(`/api/auctions/${b.id}/bids`, { amount: 50 }), 400)
  })

  test('concurrent bids never both win the same price', async () => {
    const a = ok(await as('alex').post('/api/auctions', { title: 'E2E Race', image: S.imageUrl, startingBid: 10, increment: 5, durationHours: 1 }), 201)
    const results = await Promise.all([as('mira').post(`/api/auctions/${a.id}/bids`, { amount: 10 }), as('kenji').post(`/api/auctions/${a.id}/bids`, { amount: 10 })])
    assert.deepEqual(results.map((r) => r.status).sort(), [201, 400])
    assert.equal(ok(await request(app).get(`/api/auctions/${a.id}`)).bidsCount, 1)
  })

  test('ended auctions settle once with the platform fee', async () => {
    const n0 = await unread('alex')
    await Auction.updateOne({ _id: S.auction.id }, { endsAt: new Date(Date.now() - 1000) })
    assert.ok((await settleEnded()) >= 1)
    await settleEnded() // second sweep is a no-op for this lot
    const a = ok(await request(app).get(`/api/auctions/${S.auction.id}`))
    assert.equal(a.status, 'sold')
    assert.equal(a.settlement.outcome, 'sold')
    assert.equal(a.settlement.winnerId, S.kenjiId)
    assert.equal(a.settlement.fee, 33) // 30% of 110 (Alex is not Pro)
    assert.equal(await unread('alex'), n0 + 1)
    assert.equal((await latestNotification('kenji')).type, 'auction_won')
    fails(await as('mira').post(`/api/auctions/${a.id}/bids`, { amount: 500 }), 400)
    const sales = ok(await as('alex').get('/api/marketplace/sales'))
    assert.ok(sales.sales.some((s) => s.kind === 'auction' && s.amount === 110 && s.payout === 77))
  })

  // ---- Marketplace & Pro --------------------------------------------------------------------------------
  test('dashboard, fee preview, Pro trial, admin ledger', async () => {
    const d = ok(await as('alex').get('/api/marketplace/dashboard'))
    assert.ok(d.projects.published >= 1)
    assert.equal(ok(await as('alex').get('/api/marketplace/fee-preview?amount=1000')).fee, 300)
    const pro = ok(await as('alex').post('/api/marketplace/pro/trial'))
    assert.equal(pro.pro, true)
    assert.ok(new Date(pro.proUntil) > new Date())
    assert.equal(ok(await as('alex').get('/api/marketplace/fee-preview?amount=1000')).fee, 0)
    ok(await as('alex').delete('/api/marketplace/pro'))
    assert.equal(ok(await as('alex').get('/api/marketplace/fee-preview?amount=1000')).fee, 300)
    fails(await as('alex').get('/api/marketplace/platform-earnings'), 403)
    const ledger = ok(await as('admin').get('/api/marketplace/platform-earnings'))
    assert.ok(ledger.fees >= 240 + 33)
  })

  // ---- Resources --------------------------------------------------------------------------------------------
  test('resources content and progress', async () => {
    const o = ok(await request(app).get('/api/resources'))
    assert.ok(o.articles.length && o.courses.length && o.liveEvents.length)
    assert.ok(ok(await request(app).get('/api/resources/articles/agency-or-not')).body.length > 0)
    fails(await request(app).get('/api/resources/articles/nope'), 404)
    const open = ok(await request(app).get('/api/resources/commissions?status=open'))
    assert.ok(open.every((c) => c.status === 'open'))
    ok(await request(app).get('/api/resources/live/lv1'))
    ok(await request(app).get('/api/resources/apprenticeship'))

    assert.deepEqual(ok(await as('e2e').post('/api/resources/articles/agency-or-not/save')).savedArticles, ['agency-or-not'])
    ok(await as('e2e').post('/api/resources/courses/type-basics/complete'))
    ok(await as('e2e').post('/api/resources/courses/lv1/complete')) // live replays count as watched
    fails(await as('e2e').post('/api/resources/courses/nope/complete'), 404)
    ok(await as('e2e').post('/api/resources/events/ev1/register'))
    ok(await as('e2e').put('/api/resources/quiz', { result: 'Neon Remixer' }))
    ok(await as('e2e').post('/api/resources/community/toggle'))
    ok(await as('e2e').put('/api/resources/mentor', { name: 'E', email: 'e@x.io', discipline: 'Branding', years: 4, why: 'To help' }))
    ok(await as('e2e').put('/api/resources/host', { company: 'E2E', email: 'e@x.io', type: 'Studio', role: 'Founder' }))
    const me = ok(await as('e2e').get('/api/resources/me'))
    assert.deepEqual(me.completedCourses.sort(), ['lv1', 'type-basics'])
    assert.equal(me.quizResult, 'Neon Remixer')
    assert.equal(me.joinedCommunity, true)
    assert.equal(me.registeredEvents[0], 'ev1')
    assert.ok(me.mentorApplication && me.hostRequest)
  })

  test('commissions and apprenticeship eligibility', async () => {
    fails(await as('e2e').post('/api/resources/commissions/482110/apply', { portfolio: 'p', pitch: 'x'.repeat(50), agree: true }), 400) // filled
    fails(await as('e2e').post('/api/resources/commissions/510201/apply', { portfolio: 'p', pitch: 'too short', agree: true }), 400)
    fails(await as('e2e').post('/api/resources/commissions/510201/apply', { portfolio: 'p', pitch: 'x'.repeat(50) }), 400) // must agree
    ok(await as('e2e').post('/api/resources/commissions/510201/apply', { portfolio: 'site', pitch: 'A bold, graphic wristband built from festival type.', agree: true }), 201)
    fails(await as('e2e').post('/api/resources/apprenticeship/apply', { positionId: 'op1' }), 403)
    for (let i = 1; i <= 3; i++) {
      ok(await as('e2e').post('/api/projects', { title: `E2E Work ${i}`, field: 'branding', status: 'published', images: [{ url: S.imageUrl }] }), 201)
    }
    ok(await as('e2e').post('/api/resources/payouts/toggle'))
    assert.equal(ok(await as('e2e').get('/api/resources/apprenticeship/eligibility')).eligible, true)
    fails(await as('e2e').post('/api/resources/apprenticeship/apply', { positionId: 'nope' }), 404)
    const app1 = ok(await as('e2e').post('/api/resources/apprenticeship/apply', { positionId: 'op1' }), 201)
    assert.equal(app1.employer, 'Northwind Studio')
    fails(await as('e2e').post('/api/resources/apprenticeship/apply', { positionId: 'op2' }), 409)
    fails(await as('e2e').delete('/api/resources/apprenticeship/apply'), 204)
    fails(await as('e2e').delete('/api/resources/commissions/510201/apply'), 204)
  })

  // ---- Search ---------------------------------------------------------------------------------------------------
  test('search across projects, people, categories, jobs and services', async () => {
    const all = ok(await request(app).get('/api/search?q=brand'))
    assert.ok(all.projects.total > 0 && all.people.total > 0)
    assert.ok(all.categories.fields.some((f) => f.slug === 'branding'))
    assert.ok(ok(await request(app).get('/api/search?q=mira&type=people')).some((u) => u.username === 'mira-solberg'))
    assert.ok(ok(await request(app).get('/api/search?q=poster&type=projects')).length > 0)
    assert.ok(ok(await request(app).get('/api/search?q=logo&type=jobs')).length > 0)
    assert.ok(ok(await request(app).get('/api/search?q=logo&type=services')).length > 0)
    const s = ok(await request(app).get('/api/search/suggest?q=mi'))
    assert.ok(s.people.length > 0)
    fails(await request(app).get('/api/search?q='), 400)
    ok(await request(app).get('/api/search?q=' + encodeURIComponent('(.*+?[')))  // regex characters are escaped
  })

  // ---- Account deletion -------------------------------------------------------------------------------------------
  test('delete account needs the password and ends every session', async () => {
    fails(await as('e2e').delete('/api/users/me', { password: 'wrong' }), 400)
    fails(await as('e2e').delete('/api/users/me', { password: 'final-pass-123' }), 204)
    fails(await request(app).post('/api/auth/login').send({ email: 'e2e@example.com', password: 'final-pass-123' }), 401)
    fails(await as('e2e').get('/api/auth/me'), 401)
    fails(await request(app).get('/api/users/e2e-tester'), 404)
  })
})
