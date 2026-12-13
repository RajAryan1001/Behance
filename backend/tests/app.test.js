// HTTP-layer checks that run without MongoDB: routing, validation, auth guards, error shape.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { signAccessToken } from '../src/utils/jwt.js'

const app = createApp()

test('health endpoint responds', async () => {
  const res = await request(app).get('/api/health')
  assert.equal(res.status, 200)
  assert.equal(res.body.data.status, 'ok')
})

test('meta returns taxonomies and fee constants', async () => {
  const res = await request(app).get('/api/meta')
  assert.equal(res.body.data.fields.length, 13)
  assert.equal(res.body.data.platformFeeRate, 0.3)
})

test('unknown routes return a JSON 404', async () => {
  const res = await request(app).get('/api/does-not-exist')
  assert.equal(res.status, 404)
  assert.equal(res.body.success, false)
})

test('register validates every field', async () => {
  const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: 'short' })
  assert.equal(res.status, 400)
  assert.deepEqual(Object.keys(res.body.errors).sort(), ['email', 'name', 'password'])
})

test('reset-password requires a 6-digit code', async () => {
  const res = await request(app).post('/api/auth/reset-password').send({ email: 'a@b.co', otp: '12', password: 'longenough' })
  assert.equal(res.status, 400)
  assert.ok(res.body.errors.otp)
})

test('protected routes need a token', async () => {
  for (const [method, url] of [
    ['get', '/api/auth/me'],
    ['get', '/api/notifications'],
    ['get', '/api/conversations'],
    ['post', '/api/projects'],
    ['post', '/api/jobs'],
    ['post', '/api/auctions'],
    ['get', '/api/marketplace/sales'],
    ['post', '/api/uploads/images'],
  ]) {
    const res = await request(app)[method](url)
    assert.equal(res.status, 401, `${method.toUpperCase()} ${url}`)
  }
})

test('a garbage token is rejected', async () => {
  const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-jwt')
  assert.equal(res.status, 401)
  assert.equal(res.body.message, 'Invalid token')
})

test('signed tokens carry the user id', async () => {
  const token = signAccessToken({ _id: '507f1f77bcf86cd799439011', role: 'user' })
  const [, payload] = token.split('.')
  assert.equal(JSON.parse(Buffer.from(payload, 'base64url')).sub, '507f1f77bcf86cd799439011')
})

test('query validation rejects bad enum values', async () => {
  const res = await request(app).get('/api/jobs?sort=cheapest')
  assert.equal(res.status, 400)
  assert.ok(res.body.errors.sort)
})

test('malformed JSON gives a clean 400', async () => {
  const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":')
  assert.equal(res.status, 400)
  assert.equal(res.body.message, 'Malformed JSON body')
})
