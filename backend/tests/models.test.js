// Schema behaviour that doesn't need a database (validation, virtuals, JSON shape).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { User } from '../src/modules/users/user.model.js'
import { Job } from '../src/modules/jobs/job.model.js'
import { Auction } from '../src/modules/auctions/auction.model.js'
import { Project } from '../src/modules/projects/project.model.js'

test('user JSON hides password, email, bookmarks and settings; exposes id', () => {
  const u = new User({ name: 'Ada', username: 'ada', email: 'ada@x.io', password: 'secret123', savedJobs: [], settings: {} })
  const json = u.toJSON()
  assert.equal(typeof json.id, 'string')
  for (const k of ['_id', '__v', 'password', 'email', 'savedJobs', 'savedCreatives', 'settings', 'payoutsConnected']) assert.ok(!(k in json), `${k} leaked`)
  const self = u.toSelf()
  assert.equal(self.email, 'ada@x.io')
  assert.ok(!('password' in self))
})

test('username must be 3–30 lowercase letters, numbers or dashes', () => {
  const bad = new User({ name: 'A', username: 'A b', email: 'a@b.co', password: 'x' }).validateSync()
  assert.ok(bad?.errors.username)
  const ok = new User({ name: 'Al', username: 'al-ex', email: 'a@b.co', password: 'x' }).validateSync()
  assert.equal(ok, undefined)
})

test('job budget virtual formats freelance ranges and full-time salaries', () => {
  const f = new Job({ title: 'Logo', field: 'branding', type: 'Freelance', company: 'Co', budgetMin: 1000, budgetMax: 2500 })
  assert.equal(f.toJSON().budget, 'US$ 1,000-2,500')
  const ft = new Job({ title: 'Designer', field: 'branding', type: 'Full-Time', company: 'Co', salary: '$80k / year' })
  assert.equal(ft.budget, '$80k / year')
})

test('auction exposes derived status, price and next bid', () => {
  const a = new Auction({ sellerId: User.base.Types.ObjectId.createFromTime(1), title: 'Art', image: 'x', startingBid: 50, increment: 5, endsAt: new Date(Date.now() + 3600e3) })
  let json = a.toJSON()
  assert.equal(json.status, 'live')
  assert.equal(json.currentPrice, null)
  assert.equal(json.minNextBid, 50)
  a.bids.push({ bidderId: User.base.Types.ObjectId.createFromTime(2), amount: 60 })
  json = a.toJSON()
  assert.equal(json.currentPrice, 60)
  assert.equal(json.minNextBid, 65)
  assert.equal(json.bidsCount, 1)
})

test('project field must be a known creative field', () => {
  const err = new Project({ ownerId: User.base.Types.ObjectId.createFromTime(1), title: 'X', slug: 'x', field: 'cooking' }).validateSync()
  assert.ok(err?.errors.field)
})
