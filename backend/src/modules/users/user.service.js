import { ApiError } from '../../utils/ApiError.js'
import { escapeRegex, pageMeta, sameId, searchRegex } from '../../utils/helpers.js'
import { User, PUBLIC_USER_FIELDS } from './user.model.js'
import { Follow } from './follow.model.js'
import { Project } from '../projects/project.model.js'
import { Service } from '../services/service.model.js'
import { JobBid } from '../jobs/jobBid.model.js'
import { Moodboard } from '../moodboards/moodboard.model.js'
import { RefreshToken } from '../auth/refreshToken.model.js'
import { notify } from '../notifications/notification.service.js'

const active = { deletedAt: null }

export async function getByUsername(username, viewerId) {
  const user = await User.findOne({ username: String(username).toLowerCase(), ...active })
  if (!user) throw ApiError.notFound('Creator not found')
  const [isFollowing, followsYou, projectsCount, moodboardsCount] = await Promise.all([
    viewerId ? Follow.exists({ followerId: viewerId, followeeId: user._id }) : null,
    viewerId ? Follow.exists({ followerId: user._id, followeeId: viewerId }) : null,
    Project.countDocuments({ $or: [{ ownerId: user._id }, { coOwnerIds: user._id }], status: 'published', visibility: 'public' }),
    Moodboard.countDocuments({ ownerId: user._id, ...(sameId(viewerId, user._id) ? {} : { isPrivate: false }) }),
  ])
  return { ...user.toJSON(), isFollowing: !!isFollowing, followsYou: !!followsYou, isMe: sameId(viewerId, user._id), projectsCount, moodboardsCount }
}

export async function getById(id) {
  const user = await User.findOne({ _id: id, ...active })
  if (!user) throw ApiError.notFound('Creator not found')
  return user
}

const SORTS = { popular: { followersCount: -1, _id: 1 }, recent: { createdAt: -1 }, name: { name: 1 } }

export async function listCreators({ q, skill, location, available, sort, page, limit }) {
  const filter = { ...active }
  if (q) filter.$or = [{ name: searchRegex(q) }, { username: searchRegex(q) }, { skills: searchRegex(q) }]
  if (skill) filter.skills = new RegExp(`^${escapeRegex(skill)}$`, 'i')
  if (location) filter.location = searchRegex(location)
  if (available) filter.availableForHire = available === 'true'
  const [items, total] = await Promise.all([
    User.find(filter).select(PUBLIC_USER_FIELDS).sort(SORTS[sort]).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ])
  return { items, meta: pageMeta({ page, limit }, total) }
}

/**
 * Hire › Browse Freelancers: available creators with a strip of their latest published work,
 * their services and completed-job count (accepted bids). Field filter matches creators who
 * publish in that field or offer a service in it.
 */
export async function listFreelancers({ q, field, skill, country, city, minRate, maxRate, sort, page, limit }) {
  const filter = { ...active, availableForHire: true }
  if (q) filter.$or = [{ name: searchRegex(q) }, { username: searchRegex(q) }, { skills: searchRegex(q) }, { bio: searchRegex(q) }]
  if (skill) filter.skills = new RegExp(`^${escapeRegex(skill)}$`, 'i')
  const where = []
  if (country) where.push({ location: new RegExp(`${escapeRegex(country)}\\s*$`, 'i') })
  if (city) where.push({ location: new RegExp(`^${escapeRegex(city)}`, 'i') })
  if (where.length) filter.$and = where
  if (minRate != null || maxRate != null) filter.hourlyRate = { ...(minRate != null && { $gte: minRate }), ...(maxRate != null && { $lte: maxRate }) }
  if (field) {
    const [projectOwners, serviceOwners] = await Promise.all([
      Project.distinct('ownerId', { field, status: 'published' }),
      Service.distinct('ownerId', { field, active: true }),
    ])
    filter._id = { $in: [...projectOwners, ...serviceOwners] }
  }
  const sorts = {
    recommended: { pro: -1, followersCount: -1, _id: 1 },
    followers: { followersCount: -1 },
    'rate-low': { hourlyRate: 1 },
    'rate-high': { hourlyRate: -1 },
    recent: { createdAt: -1 },
  }
  const [users, total] = await Promise.all([
    User.find(filter).select(PUBLIC_USER_FIELDS).sort(sorts[sort]).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ])
  const ids = users.map((u) => u._id)
  const [projects, services, completed] = await Promise.all([
    Project.find({ $or: [{ ownerId: { $in: ids } }, { coOwnerIds: { $in: ids } }], status: 'published', visibility: 'public' })
      .select('ownerId coOwnerIds slug title cover publishedAt')
      .sort({ publishedAt: -1 })
      .lean(),
    Service.find({ ownerId: { $in: ids }, active: true }).select('ownerId title price field cover').lean(),
    JobBid.aggregate([{ $match: { bidderId: { $in: ids }, status: 'accepted' } }, { $group: { _id: '$bidderId', n: { $sum: 1 } } }]),
  ])
  const doneBy = Object.fromEntries(completed.map((c) => [String(c._id), c.n]))
  const items = users.map((u) => {
    const uid = String(u._id)
    const [cityName, ...rest] = (u.location || '').split(', ')
    return {
      ...u.toJSON(),
      city: cityName || '',
      country: rest.at(-1) || '',
      work: projects
        .filter((p) => sameId(p.ownerId, uid) || (p.coOwnerIds || []).some((c) => sameId(c, uid)))
        .slice(0, 10)
        .map((p) => ({ src: p.cover, slug: p.slug, title: p.title })),
      services: services.filter((s) => sameId(s.ownerId, uid)).map((s) => ({ id: String(s._id), title: s.title, price: s.price, field: s.field, cover: s.cover })),
      jobsCompleted: doneBy[uid] || 0,
    }
  })
  return { items, meta: pageMeta({ page, limit }, total) }
}

export async function updateProfile(user, changes) {
  if (changes.username && changes.username !== user.username) {
    if (await User.exists({ username: changes.username, _id: { $ne: user._id } })) {
      throw ApiError.conflict('That username is taken')
    }
  }
  Object.assign(user, changes)
  await user.save()
  return user
}

export async function completeOnboarding(user, changes) {
  await updateProfile(user, changes)
  user.onboardingDone = true
  await user.save()
  return user
}

export async function updateSettings(user, changes) {
  user.settings = { ...(user.settings?.toObject?.() ?? user.settings ?? {}), ...changes }
  await user.save()
  return user.settings
}

// ---- Follow graph ----------------------------------------------------------------------------
export async function follow(me, targetId) {
  if (sameId(me._id, targetId)) throw ApiError.badRequest('You can’t follow yourself')
  await getById(targetId)
  const res = await Follow.updateOne({ followerId: me._id, followeeId: targetId }, { $setOnInsert: { followerId: me._id, followeeId: targetId } }, { upsert: true })
  if (res.upsertedCount) {
    await Promise.all([
      User.updateOne({ _id: me._id }, { $inc: { followingCount: 1 } }),
      User.updateOne({ _id: targetId }, { $inc: { followersCount: 1 } }),
      notify({ userId: targetId, type: 'follow', actorId: me._id, link: `/profile/${me.username}` }),
    ])
  }
  return { following: true }
}

export async function unfollow(me, targetId) {
  const res = await Follow.deleteOne({ followerId: me._id, followeeId: targetId })
  if (res.deletedCount) {
    await Promise.all([
      User.updateOne({ _id: me._id }, { $inc: { followingCount: -1 } }),
      User.updateOne({ _id: targetId }, { $inc: { followersCount: -1 } }),
    ])
  }
  return { following: false }
}

/** `kind` = 'followers' (who follows userId) | 'following' (whom userId follows) */
export async function followList(userId, kind, { page, limit, skip }, viewerId) {
  const filter = kind === 'followers' ? { followeeId: userId } : { followerId: userId }
  const otherKey = kind === 'followers' ? 'followerId' : 'followeeId'
  const [edges, total] = await Promise.all([
    Follow.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Follow.countDocuments(filter),
  ])
  const ids = edges.map((e) => e[otherKey])
  const users = await User.find({ _id: { $in: ids }, ...active }).select(PUBLIC_USER_FIELDS)
  const mine = viewerId ? new Set((await Follow.find({ followerId: viewerId, followeeId: { $in: ids } }).lean()).map((e) => String(e.followeeId))) : new Set()
  const byId = new Map(users.map((u) => [String(u._id), u]))
  const items = ids.map((id) => byId.get(String(id))).filter(Boolean).map((u) => ({ ...u.toJSON(), isFollowing: mine.has(String(u._id)) }))
  return { items, meta: pageMeta({ page, limit }, total) }
}

export async function followGraph(limit = 20000) {
  const edges = await Follow.find().select('followerId followeeId').sort({ _id: 1 }).limit(limit).lean()
  return edges.map((e) => [String(e.followerId), String(e.followeeId)])
}

export const followingIds = async (userId) => (await Follow.find({ followerId: userId }).select('followeeId').lean()).map((e) => e.followeeId)

// ---- Saved creatives (hire shortlist) ----------------------------------------------------------
export async function toggleSavedCreative(me, creatorId) {
  await getById(creatorId)
  const saved = me.savedCreatives.some((id) => sameId(id, creatorId))
  await User.updateOne({ _id: me._id }, saved ? { $pull: { savedCreatives: creatorId } } : { $addToSet: { savedCreatives: creatorId } })
  return { saved: !saved }
}

export async function savedCreatives(me) {
  return User.find({ _id: { $in: me.savedCreatives }, ...active }).select(PUBLIC_USER_FIELDS)
}

// ---- Account deletion (soft delete + anonymise) --------------------------------------------------
export async function deleteAccount(userId, password) {
  const user = await User.findById(userId).select('+password')
  if (!(await user.comparePassword(password))) throw ApiError.badRequest('Password is incorrect', { password: 'Password is incorrect' })
  const tag = `deleted-${String(user._id).slice(-8)}`
  user.set({
    deletedAt: new Date(),
    name: 'Deleted user',
    username: tag,
    email: `${tag}@deleted.invalid`,
    avatar: '',
    cover: '',
    bio: '',
    website: '',
    skills: [],
    availableForHire: false,
  })
  await user.save()
  await Promise.all([
    RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() }),
    Project.updateMany({ ownerId: user._id }, { visibility: 'private' }),
    Service.updateMany({ ownerId: user._id }, { active: false }),
  ])
}
