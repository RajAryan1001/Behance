import { Router } from 'express'
import { z } from 'zod'
import { optionalAuth } from '../../middlewares/auth.js'
import { validate } from '../../middlewares/validate.js'
import { ok } from '../../utils/response.js'
import { searchRegex } from '../../utils/helpers.js'
import { FIELDS, TOOLS } from '../meta/meta.data.js'
import { User, PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { list as listProjects } from '../projects/project.service.js'
import { Project, PUBLIC_FILTER } from '../projects/project.model.js'
import { Job } from '../jobs/job.model.js'
import { Service, populateServiceOwner } from '../services/service.model.js'

const r = Router()

const query = z.object({
  q: z.string().trim().min(1, 'Type something to search').max(100),
  type: z.enum(['all', 'projects', 'people', 'categories', 'jobs', 'services']).default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
})

async function people(q, { page, limit }) {
  const rx = searchRegex(q)
  const filter = { deletedAt: null, $or: [{ name: rx }, { username: rx }, { skills: rx }, { location: rx }] }
  const [items, total] = await Promise.all([
    User.find(filter).select(PUBLIC_USER_FIELDS).sort({ followersCount: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ])
  return { items, total }
}

function categories(q) {
  const rx = searchRegex(q)
  return {
    fields: FIELDS.filter((f) => rx.test(f.name) || rx.test(f.slug)),
    tools: TOOLS.filter((t) => rx.test(t)),
  }
}

async function jobs(q, limit) {
  const rx = searchRegex(q)
  return Job.find({ status: { $ne: 'closed' }, $or: [{ title: rx }, { company: rx }, { description: rx }] }).sort({ postedAt: -1 }).limit(limit)
}

async function services(q, limit) {
  const rx = searchRegex(q)
  return Service.find({ active: true, $or: [{ title: rx }, { description: rx }] }).sort({ rating: -1 }).limit(limit).populate(populateServiceOwner)
}

// GET /api/search?q=logo&type=all|projects|people|categories|jobs|services
r.get('/', optionalAuth, validate({ query }), async (req, res) => {
  const { q, type, page, limit } = req.query
  if (type === 'projects') {
    const { items, meta } = await listProjects({ q, page, limit, sort: 'recommended', tab: 'appreciated' }, req.userId)
    return ok(res, items, meta)
  }
  if (type === 'people') {
    const { items, total } = await people(q, { page, limit })
    return ok(res, items, { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) })
  }
  if (type === 'categories') return ok(res, categories(q))
  if (type === 'jobs') return ok(res, await jobs(q, limit))
  if (type === 'services') return ok(res, await services(q, limit))

  // "all": a preview of each kind with totals
  const [projects, ppl, js, ss] = await Promise.all([
    listProjects({ q, page: 1, limit: 12, sort: 'appreciated' }, req.userId),
    people(q, { page: 1, limit: 8 }),
    jobs(q, 5),
    services(q, 5),
  ])
  ok(res, {
    projects: { items: projects.items, total: projects.meta.total },
    people: { items: ppl.items, total: ppl.total },
    categories: categories(q),
    jobs: js,
    services: ss,
  })
})

// Lightweight typeahead for the header search box
r.get('/suggest', validate({ query: z.object({ q: z.string().trim().min(1).max(60) }) }), async (req, res) => {
  const rx = new RegExp(`^${searchRegex(req.query.q).source}`, 'i')
  const [users, projectTitles] = await Promise.all([
    User.find({ deletedAt: null, $or: [{ name: rx }, { username: rx }] }).select('name username avatar').limit(5),
    Project.find({ ...PUBLIC_FILTER, title: rx }).select('title slug').limit(5),
  ])
  ok(res, { people: users, projects: projectTitles, fields: categories(req.query.q).fields.slice(0, 4) })
})

export default r
