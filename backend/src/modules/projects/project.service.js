import crypto from 'node:crypto'
import { ApiError } from '../../utils/ApiError.js'
import { isObjectId, pageMeta, randomSuffix, sameId, searchRegex, slugify, escapeRegex } from '../../utils/helpers.js'
import { User, PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { followingIds } from '../users/user.service.js'
import { Moodboard } from '../moodboards/moodboard.model.js'
import { notify } from '../notifications/notification.service.js'
import { Appreciation, Comment, Project, ProjectView, PUBLIC_FILTER, populateOwner, populateOwners } from './project.model.js'

// ---- Helpers ---------------------------------------------------------------------------------
const canSee = (project, viewerId) =>
  project.status === 'published' && project.visibility === 'public'
    ? true
    : sameId(project.ownerId, viewerId) || (project.coOwnerIds || []).some((id) => sameId(id, viewerId))

const isOwner = (project, userId) => sameId(project.ownerId, userId)

/** Add viewer-specific flags (appreciatedByMe, savedByMe) to a list of projects. */
export async function decorate(projects, viewerId) {
  const list = projects.map((p) => (p.toJSON ? p.toJSON() : p))
  if (!viewerId || !list.length) return list.map((p) => ({ ...p, appreciatedByMe: false, savedByMe: false }))
  const ids = list.map((p) => p.id)
  const [liked, boards] = await Promise.all([
    Appreciation.find({ userId: viewerId, projectId: { $in: ids } }).select('projectId').lean(),
    Moodboard.find({ ownerId: viewerId, projectIds: { $in: ids } }).select('projectIds').lean(),
  ])
  const likedSet = new Set(liked.map((a) => String(a.projectId)))
  const savedSet = new Set(boards.flatMap((b) => b.projectIds.map(String)))
  return list.map((p) => ({ ...p, appreciatedByMe: likedSet.has(p.id), savedByMe: savedSet.has(p.id) }))
}

async function uniqueSlug(title) {
  const base = slugify(title)
  for (let i = 0; i < 6; i++) {
    const slug = `${base}-${randomSuffix(5)}`
    if (!(await Project.exists({ slug }))) return slug
  }
  return `${base}-${Date.now().toString(36)}`
}

async function validCoOwners(ids = [], ownerId) {
  const clean = [...new Set(ids.filter((id) => isObjectId(id) && !sameId(id, ownerId)))]
  if (!clean.length) return []
  const found = await User.find({ _id: { $in: clean }, deletedAt: null }).select('_id').lean()
  return found.map((u) => u._id)
}

// ---- Discover / browse -----------------------------------------------------------------------
const SORTS = {
  recommended: { featured: -1, appreciations: -1, publishedAt: -1 },
  appreciated: { appreciations: -1, publishedAt: -1 },
  viewed: { views: -1, publishedAt: -1 },
  recent: { publishedAt: -1 },
  discussed: { commentsCount: -1, publishedAt: -1 },
}
const TAB_SORT = { 'for-you': 'recommended', best: 'appreciated', featured: 'recent', appreciated: 'appreciated', viewed: 'viewed', recent: 'recent' }

async function buildFilter({ tab, field, tool, tag, location, q }) {
  const filter = { ...PUBLIC_FILTER }
  if (tab === 'best') filter.bestOf = true
  if (tab === 'featured') filter.featured = true
  if (field) filter.field = field
  if (tool) filter.tools = new RegExp(`^${escapeRegex(tool)}$`, 'i')
  if (tag) filter.tags = tag.toLowerCase()
  if (location) {
    const owners = await User.find({ location: searchRegex(location), deletedAt: null }).distinct('_id')
    filter.ownerId = { $in: owners }
  }
  if (q) {
    const rx = searchRegex(q)
    const owners = await User.find({ $or: [{ name: rx }, { username: rx }], deletedAt: null }).distinct('_id')
    filter.$or = [{ title: rx }, { tags: rx }, { tools: rx }, { description: rx }, { ownerId: { $in: owners } }]
  }
  return filter
}

export async function list(query, viewerId) {
  const { page, limit } = query
  const filter = await buildFilter(query)
  const sortKey = query.sort || TAB_SORT[query.tab] || 'recommended'

  // Personalised "For You": projects from people you follow are boosted to the top
  if (viewerId && sortKey === 'recommended' && (!query.tab || query.tab === 'for-you')) {
    const follows = await followingIds(viewerId)
    if (follows.length) {
      const ranked = await Project.aggregate([
        { $match: filter },
        { $addFields: { _boost: { $add: [{ $cond: [{ $in: ['$ownerId', follows] }, 5000, 0] }, { $cond: ['$featured', 1500, 0] }, '$appreciations'] } } },
        { $sort: { _boost: -1, publishedAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        { $project: { _id: 1 } },
      ])
      const ids = ranked.map((r) => r._id)
      const [docs, total] = await Promise.all([Project.find({ _id: { $in: ids } }).populate(populateOwner), Project.countDocuments(filter)])
      const byId = new Map(docs.map((d) => [String(d._id), d]))
      return { items: await decorate(ids.map((id) => byId.get(String(id))).filter(Boolean), viewerId), meta: pageMeta({ page, limit }, total) }
    }
  }

  const [items, total] = await Promise.all([
    Project.find(filter).sort(SORTS[sortKey]).skip((page - 1) * limit).limit(limit).populate(populateOwner),
    Project.countDocuments(filter),
  ])
  return { items: await decorate(items, viewerId), meta: pageMeta({ page, limit }, total) }
}

/** Projects by people the viewer follows, newest first. */
export async function followingFeed(viewerId, { page, limit }) {
  const ids = await followingIds(viewerId)
  const filter = { ...PUBLIC_FILTER, $or: [{ ownerId: { $in: ids } }, { coOwnerIds: { $in: ids } }] }
  const [items, total] = await Promise.all([
    Project.find(filter).sort({ publishedAt: -1 }).skip((page - 1) * limit).limit(limit).populate(populateOwner),
    Project.countDocuments(filter),
  ])
  return { items: await decorate(items, viewerId), meta: pageMeta({ page, limit }, total) }
}

/** A creator's projects. The owner also sees drafts & private work (`status` filter optional). */
export async function byUser(userId, viewerId, { status, page, limit }) {
  const mine = sameId(userId, viewerId)
  const filter = { $or: [{ ownerId: userId }, { coOwnerIds: userId }], ...(mine ? (status ? { status } : {}) : PUBLIC_FILTER) }
  const [items, total] = await Promise.all([
    Project.find(filter).sort({ publishedAt: -1, updatedAt: -1 }).skip((page - 1) * limit).limit(limit).populate(populateOwner),
    Project.countDocuments(filter),
  ])
  return { items: await decorate(items, viewerId), meta: pageMeta({ page, limit }, total) }
}

/** Projects a user appreciated (profile › Appreciations tab). */
export async function appreciatedBy(userId, viewerId, { page, limit }) {
  const likes = await Appreciation.find({ userId }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean()
  const docs = await Project.find({ _id: { $in: likes.map((l) => l.projectId) }, ...PUBLIC_FILTER }).populate(populateOwner)
  const byId = new Map(docs.map((d) => [String(d._id), d]))
  const total = await Appreciation.countDocuments({ userId })
  return { items: await decorate(likes.map((l) => byId.get(String(l.projectId))).filter(Boolean), viewerId), meta: pageMeta({ page, limit }, total) }
}

// ---- Single project --------------------------------------------------------------------------
export async function getBySlug(slug, viewerId) {
  const project = await Project.findOne({ slug }).populate(populateOwners)
  if (!project || !canSee(project, viewerId)) throw ApiError.notFound('Project not found')
  const [decorated] = await decorate([project], viewerId)
  const moreByOwner = await Project.find({ ownerId: project.ownerId, _id: { $ne: project._id }, ...PUBLIC_FILTER })
    .sort({ publishedAt: -1 })
    .limit(6)
    .select('title slug cover appreciations views')
  return { ...decorated, moreByOwner }
}

export async function getOwned(id, userId) {
  const project = await Project.findById(id)
  if (!project) throw ApiError.notFound('Project not found')
  if (!isOwner(project, userId)) throw ApiError.forbidden('Only the owner can change this project')
  return project
}

/** Count a view once per viewer per day (signed-in user id, or a hash of ip + user agent). */
export async function registerView(slug, { userId, ip, userAgent }) {
  const project = await Project.findOne({ slug, ...PUBLIC_FILTER }).select('_id ownerId views')
  if (!project) throw ApiError.notFound('Project not found')
  if (sameId(project.ownerId, userId)) return { views: project.views, counted: false }
  const viewerKey = userId ? `u:${userId}` : `a:${crypto.createHash('sha256').update(`${ip}|${userAgent}`).digest('hex').slice(0, 32)}`
  try {
    await ProjectView.create({ projectId: project._id, viewerKey })
  } catch (e) {
    if (e.code === 11000) return { views: project.views, counted: false }
    throw e
  }
  const [updated] = await Promise.all([
    Project.findByIdAndUpdate(project._id, { $inc: { views: 1 } }, { new: true }).select('views'),
    User.updateOne({ _id: project.ownerId }, { $inc: { 'stats.views': 1 } }),
  ])
  return { views: updated.views, counted: true }
}

export async function create(user, data) {
  const status = data.status || 'draft'
  const project = await Project.create({
    ...data,
    ownerId: user._id,
    coOwnerIds: await validCoOwners(data.coOwnerIds, user._id),
    title: data.title || 'Untitled',
    field: data.field || 'graphic-design',
    slug: await uniqueSlug(data.title || 'untitled'),
    cover: data.cover || data.images?.[0]?.url || '',
    status,
    publishedAt: status === 'published' ? new Date() : null,
  })
  if (status === 'published') await notify({ userId: user._id, type: 'published', projectId: project._id, link: `/project/${project.slug}` })
  return project.populate(populateOwners)
}

export async function update(id, user, changes) {
  const project = await getOwned(id, user._id)
  const wasDraft = project.status === 'draft'
  if (changes.coOwnerIds) changes.coOwnerIds = await validCoOwners(changes.coOwnerIds, user._id)
  if (changes.title && changes.title !== project.title) changes.slug = await uniqueSlug(changes.title)
  if (changes.images && !changes.cover && (!project.cover || !changes.images.some((i) => i.url === project.cover))) {
    changes.cover = changes.images[0]?.url || ''
  }
  project.set(changes)
  if (project.status === 'published' && !project.images.length && !project.cover) {
    throw ApiError.badRequest('Add at least one image before publishing', { images: 'Add at least one image before publishing' })
  }
  if (wasDraft && project.status === 'published') project.publishedAt = new Date()
  await project.save()
  if (wasDraft && project.status === 'published') {
    await notify({ userId: user._id, type: 'published', projectId: project._id, link: `/project/${project.slug}` })
  }
  return project.populate(populateOwners)
}

export async function remove(id, userId) {
  const project = await getOwned(id, userId)
  const likes = project.appreciations
  await Promise.all([
    project.deleteOne(),
    Appreciation.deleteMany({ projectId: project._id }),
    Comment.deleteMany({ projectId: project._id }),
    Moodboard.updateMany({ projectIds: project._id }, { $pull: { projectIds: project._id } }),
    User.updateOne({ _id: userId }, { $inc: { 'stats.appreciations': -likes } }),
  ])
}

export async function setFlags(id, flags) {
  const project = await Project.findByIdAndUpdate(id, flags, { new: true })
  if (!project) throw ApiError.notFound('Project not found')
  if (flags.featured) await notify({ userId: project.ownerId, type: 'featured', projectId: project._id, link: `/project/${project.slug}` })
  return project
}

// ---- Appreciate ------------------------------------------------------------------------------
async function visibleProject(id, viewerId) {
  const project = await Project.findById(id)
  if (!project || !canSee(project, viewerId)) throw ApiError.notFound('Project not found')
  return project
}

export async function appreciate(id, user) {
  const project = await visibleProject(id, user._id)
  const res = await Appreciation.updateOne({ userId: user._id, projectId: project._id }, { $setOnInsert: { userId: user._id, projectId: project._id } }, { upsert: true })
  if (res.upsertedCount) {
    project.appreciations += 1
    await Promise.all([
      Project.updateOne({ _id: project._id }, { $inc: { appreciations: 1 } }),
      User.updateOne({ _id: project.ownerId }, { $inc: { 'stats.appreciations': 1 } }),
      notify({ userId: project.ownerId, type: 'appreciate', actorId: user._id, projectId: project._id, link: `/project/${project.slug}` }),
    ])
  }
  return { appreciated: true, appreciations: project.appreciations }
}

export async function unappreciate(id, user) {
  const project = await visibleProject(id, user._id)
  const res = await Appreciation.deleteOne({ userId: user._id, projectId: project._id })
  if (res.deletedCount) {
    project.appreciations = Math.max(0, project.appreciations - 1)
    await Promise.all([
      Project.updateOne({ _id: project._id, appreciations: { $gt: 0 } }, { $inc: { appreciations: -1 } }),
      User.updateOne({ _id: project.ownerId }, { $inc: { 'stats.appreciations': -1 } }),
    ])
  }
  return { appreciated: false, appreciations: project.appreciations }
}

// ---- Comments --------------------------------------------------------------------------------
export async function comments(projectId, viewerId, { page, limit }) {
  await visibleProject(projectId, viewerId)
  const [items, total] = await Promise.all([
    Comment.find({ projectId }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate({ path: 'user', select: PUBLIC_USER_FIELDS }),
    Comment.countDocuments({ projectId }),
  ])
  return { items, meta: pageMeta({ page, limit }, total) }
}

export async function addComment(projectId, user, text) {
  const project = await visibleProject(projectId, user._id)
  const comment = await Comment.create({ projectId, userId: user._id, text })
  await Promise.all([
    Project.updateOne({ _id: projectId }, { $inc: { commentsCount: 1 } }),
    notify({ userId: project.ownerId, type: 'comment', actorId: user._id, projectId, text: text.slice(0, 140), link: `/project/${project.slug}` }),
  ])
  return comment.populate({ path: 'user', select: PUBLIC_USER_FIELDS })
}

/** Comment author or the project owner can delete a comment. */
export async function deleteComment(commentId, userId) {
  const comment = await Comment.findById(commentId)
  if (!comment) throw ApiError.notFound('Comment not found')
  const project = await Project.findById(comment.projectId).select('ownerId')
  if (!sameId(comment.userId, userId) && !sameId(project?.ownerId, userId)) throw ApiError.forbidden()
  await comment.deleteOne()
  await Project.updateOne({ _id: comment.projectId, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } })
}
