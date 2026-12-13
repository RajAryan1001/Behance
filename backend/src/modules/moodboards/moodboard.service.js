import { ApiError } from '../../utils/ApiError.js'
import { pageMeta, sameId } from '../../utils/helpers.js'
import { Project, PUBLIC_FILTER, populateOwner } from '../projects/project.model.js'
import { decorate } from '../projects/project.service.js'
import { Moodboard, populateMoodboardOwner } from './moodboard.model.js'

const MAX_PROJECTS = 500

/** Attach up to 4 preview covers (for board cards). */
async function withPreviews(boards) {
  const ids = [...new Set(boards.flatMap((b) => b.projectIds.slice(0, 4).map(String)))]
  const covers = new Map((await Project.find({ _id: { $in: ids } }).select('cover').lean()).map((p) => [String(p._id), p.cover]))
  return boards.map((b) => ({ ...b.toJSON(), previews: b.projectIds.slice(0, 4).map((id) => covers.get(String(id))).filter(Boolean) }))
}

export async function mine(userId) {
  return withPreviews(await Moodboard.find({ ownerId: userId }).sort({ updatedAt: -1 }))
}

export async function byUser(userId, viewerId) {
  const filter = { ownerId: userId, ...(sameId(userId, viewerId) ? {} : { isPrivate: false }) }
  return withPreviews(await Moodboard.find(filter).sort({ updatedAt: -1 }).populate(populateMoodboardOwner))
}

export async function community({ page, limit }) {
  const filter = { isPrivate: false, 'projectIds.0': { $exists: true } }
  const [items, total] = await Promise.all([
    Moodboard.find(filter).sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit).populate(populateMoodboardOwner),
    Moodboard.countDocuments(filter),
  ])
  return { items: await withPreviews(items), meta: pageMeta({ page, limit }, total) }
}

/** Private boards are visible to their owner only. */
export async function get(id, viewerId) {
  const board = await Moodboard.findById(id).populate(populateMoodboardOwner)
  if (!board || (board.isPrivate && !sameId(board.ownerId, viewerId))) throw ApiError.notFound('Moodboard not found')
  const docs = await Project.find({ _id: { $in: board.projectIds }, ...PUBLIC_FILTER }).populate(populateOwner)
  const byId = new Map(docs.map((d) => [String(d._id), d]))
  const projects = await decorate(board.projectIds.map((id) => byId.get(String(id))).filter(Boolean), viewerId)
  return { ...board.toJSON(), isMine: sameId(board.ownerId, viewerId), projects }
}

async function own(id, userId) {
  const board = await Moodboard.findById(id)
  if (!board || !sameId(board.ownerId, userId)) throw ApiError.notFound('Moodboard not found')
  return board
}

async function assertProject(projectId) {
  if (!(await Project.exists({ _id: projectId, ...PUBLIC_FILTER }))) throw ApiError.notFound('Project not found')
}

export async function create(userId, { name, description = '', isPrivate = false, projectId }) {
  if (projectId) await assertProject(projectId)
  return Moodboard.create({ ownerId: userId, name, description, isPrivate, projectIds: projectId ? [projectId] : [] })
}

export async function update(id, userId, changes) {
  const board = await own(id, userId)
  board.set(changes)
  await board.save()
  return board
}

export async function remove(id, userId) {
  const board = await own(id, userId)
  await board.deleteOne()
}

/** Toggle: saves the project if missing (to the front), removes it if present. */
export async function toggleProject(id, userId, projectId) {
  const board = await own(id, userId)
  const has = board.projectIds.some((p) => sameId(p, projectId))
  if (has) {
    board.projectIds.pull(projectId)
  } else {
    await assertProject(projectId)
    if (board.projectIds.length >= MAX_PROJECTS) throw ApiError.badRequest('This moodboard is full')
    board.projectIds.unshift(projectId)
  }
  await board.save()
  return { saved: !has, board }
}

export async function removeProject(id, userId, projectId) {
  const board = await own(id, userId)
  board.projectIds.pull(projectId)
  await board.save()
  return board
}

/** Which of my boards contain this project (for the "Save to moodboard" modal). */
export async function boardsContaining(userId, projectId) {
  return (await Moodboard.find({ ownerId: userId, projectIds: projectId }).select('_id').lean()).map((b) => String(b._id))
}
