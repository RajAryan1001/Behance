import { ApiError } from '../../utils/ApiError.js'
import { User } from '../users/user.model.js'
import { Project } from '../projects/project.model.js'
import { Article, ApprenticeshipContent, Commission, CommunityEvent, Course, LiveEvent } from './content.model.js'
import { ApprenticeshipApplication, CommissionApplication, ResourceProgress } from './progress.model.js'

const REQUIRED_PROJECTS = 3 // apprenticeship eligibility

// ---- Content (public) --------------------------------------------------------------------------
export const overview = async () => {
  const [articles, courses, liveEvents, events, commissions] = await Promise.all([
    Article.find({ published: true }).sort({ order: 1 }).select('-body'),
    Course.find().sort({ order: 1 }),
    LiveEvent.find().sort({ date: -1 }),
    CommunityEvent.find({ date: { $gte: new Date() } }).sort({ date: 1 }),
    Commission.find({ status: 'open' }).sort({ createdAt: -1 }).limit(6),
  ])
  return { articles, courses, liveEvents, events, commissions }
}

export async function articles({ category }) {
  return Article.find({ published: true, ...(category ? { category } : {}) }).sort({ order: 1 }).select('-body')
}

export async function article(slug) {
  const a = await Article.findOne({ slug, published: true })
  if (!a) throw ApiError.notFound('Article not found')
  return a
}

export const courses = () => Course.find().sort({ order: 1 })
export async function course(slug) {
  const c = await Course.findOne({ slug })
  if (!c) throw ApiError.notFound('Course not found')
  return c
}

export const liveEvents = () => LiveEvent.find().sort({ date: -1 })
export async function liveEvent(key) {
  const e = await LiveEvent.findOneAndUpdate({ key }, { $inc: { views: 1 } }, { new: true })
  if (!e) throw ApiError.notFound('Live event not found')
  return e
}

export const events = () => CommunityEvent.find().sort({ date: 1 })

export async function commissions({ category, status }) {
  const filter = {}
  if (category && category !== 'all') filter.category = category
  if (status) filter.status = status
  return Commission.find(filter).sort({ status: -1, createdAt: -1 })
}

export async function commission(key) {
  const c = await Commission.findOne({ key: String(key) })
  if (!c) throw ApiError.notFound('Commission not found')
  return c
}

export async function apprenticeship() {
  return (await ApprenticeshipContent.findOne({ singleton: 'apprenticeship' })) || { employers: [], mentors: [], openPositions: [], faq: [] }
}

// ---- Per-user progress -----------------------------------------------------------------------------
const progressOf = (userId) =>
  ResourceProgress.findOneAndUpdate({ userId }, { $setOnInsert: { userId } }, { upsert: true, new: true, setDefaultsOnInsert: true })

/** Everything the Resources pages need about the signed-in user, in one call. */
export async function myState(user) {
  const [progress, commissionApplications, apprenticeshipApp, eligibility] = await Promise.all([
    progressOf(user._id),
    CommissionApplication.find({ userId: user._id }).sort({ createdAt: -1 }),
    ApprenticeshipApplication.findOne({ userId: user._id }),
    eligibilityFor(user),
  ])
  return {
    ...progress.toJSON(),
    payoutsConnected: !!user.payoutsConnected,
    commissionApplications,
    apprenticeship: apprenticeshipApp,
    eligibility,
  }
}

async function toggleIn(userId, field, value, exists) {
  if (exists) await exists()
  const p = await progressOf(userId)
  const has = p[field].includes(value)
  await ResourceProgress.updateOne({ userId }, has ? { $pull: { [field]: value } } : { $addToSet: { [field]: value } })
  return { [field]: has ? p[field].filter((v) => v !== value) : [...p[field], value], active: !has }
}

export const toggleSaveArticle = (userId, slug) => toggleIn(userId, 'savedArticles', slug, () => article(slug))
// Courses and live-stream replays share the "watched" list (the frontend does the same)
export const toggleCourseComplete = (userId, slug) =>
  toggleIn(userId, 'completedCourses', slug, async () => {
    if (!(await Course.exists({ slug })) && !(await LiveEvent.exists({ key: slug }))) throw ApiError.notFound('Course not found')
  })

export async function toggleEvent(userId, key) {
  if (!(await CommunityEvent.exists({ key }))) throw ApiError.notFound('Event not found')
  const result = await toggleIn(userId, 'registeredEvents', key)
  await CommunityEvent.updateOne({ key }, { $inc: { registrations: result.active ? 1 : -1 } })
  return result
}

export async function setQuizResult(userId, result) {
  await progressOf(userId)
  await ResourceProgress.updateOne({ userId }, { quizResult: result })
  return { quizResult: result }
}

export async function toggleCommunity(userId) {
  const p = await progressOf(userId)
  p.joinedCommunity = !p.joinedCommunity
  await p.save()
  return { joinedCommunity: p.joinedCommunity }
}

export async function setMentor(userId, data) {
  await progressOf(userId)
  const value = data ? { ...data, at: new Date() } : null
  await ResourceProgress.updateOne({ userId }, { mentorApplication: value })
  return { mentorApplication: value }
}

export async function setHost(userId, data) {
  await progressOf(userId)
  const value = data ? { ...data, at: new Date() } : null
  await ResourceProgress.updateOne({ userId }, { hostRequest: value })
  return { hostRequest: value }
}

export async function togglePayouts(user) {
  user.payoutsConnected = !user.payoutsConnected
  await user.save()
  return { payoutsConnected: user.payoutsConnected }
}

// ---- Commissions -------------------------------------------------------------------------------------
export async function applyCommission(userId, key, { portfolio, pitch }) {
  const c = await commission(key)
  if (c.status !== 'open') throw ApiError.badRequest('This commission is no longer taking applications')
  const existing = await CommissionApplication.exists({ userId, commissionKey: c.key })
  const app = await CommissionApplication.findOneAndUpdate(
    { userId, commissionKey: c.key },
    { portfolio, pitch, status: 'In review' },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )
  if (!existing) await Commission.updateOne({ _id: c._id }, { $inc: { applicationsCount: 1 } })
  return app
}

export async function withdrawCommission(userId, key) {
  const res = await CommissionApplication.deleteOne({ userId, commissionKey: String(key) })
  if (res.deletedCount) await Commission.updateOne({ key: String(key), applicationsCount: { $gt: 0 } }, { $inc: { applicationsCount: -1 } })
}

// ---- Apprenticeship ------------------------------------------------------------------------------------
/** 3 published projects + payouts connected + at least one commission application. */
export async function eligibilityFor(user) {
  const [projects, commissionsApplied] = await Promise.all([
    Project.countDocuments({ ownerId: user._id, status: 'published' }),
    CommissionApplication.countDocuments({ userId: user._id }),
  ])
  const steps = {
    projects: { done: projects >= REQUIRED_PROJECTS, count: projects, required: REQUIRED_PROJECTS },
    payouts: { done: !!user.payoutsConnected },
    commission: { done: commissionsApplied > 0, count: commissionsApplied },
  }
  return { ...steps, eligible: Object.values(steps).every((s) => s.done) }
}

export async function applyApprenticeship(userId, positionKey) {
  const user = await User.findById(userId)
  const { eligible } = await eligibilityFor(user)
  if (!eligible) throw ApiError.forbidden('Complete the three eligibility steps to unlock open positions')
  const content = await apprenticeship()
  const position = content.openPositions.find((p) => p.key === positionKey)
  if (!position) throw ApiError.notFound('Position not found')
  if (await ApprenticeshipApplication.exists({ userId })) throw ApiError.conflict('You already have an apprenticeship application — withdraw it to apply elsewhere')
  return ApprenticeshipApplication.create({ userId, positionKey, title: position.title, employer: position.employer })
}

export async function withdrawApprenticeship(userId) {
  await ApprenticeshipApplication.deleteOne({ userId })
}
