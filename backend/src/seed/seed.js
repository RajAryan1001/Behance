/**
 * Seed MongoDB with the same demo content the frontend ships with (src/seed/data/* are copies of
 * frontend/src/data/*). Frontend ids (u1, p1, j1, "me"…) are mapped to real ObjectIds.
 *
 *   npm run seed            → wipes the CreativeHub collections and re-seeds
 *   npm run seed -- --force → required when NODE_ENV=production
 *
 * Every seeded account uses the password in SEED_PASSWORD (default: Password@123).
 *   Demo user : alex@creativehub.demo
 *   Admin     : admin@creativehub.demo
 *   Creators  : <username>@creativehub.demo  (e.g. mira-solberg@creativehub.demo)
 */
import { pathToFileURL } from 'node:url'
import bcrypt from 'bcryptjs'
import mongoose from '../config/mongoose.js'
import { env } from '../config/env.js'
import { connectDB, disconnectDB } from '../config/db.js'
import { feeBreakdown } from '../utils/marketplace.js'

import { User } from '../modules/users/user.model.js'
import { Follow } from '../modules/users/follow.model.js'
import { Project, Appreciation, Comment, ProjectView } from '../modules/projects/project.model.js'
import { Moodboard } from '../modules/moodboards/moodboard.model.js'
import { Conversation, Message, pairKeyOf } from '../modules/messages/message.model.js'
import { Notification } from '../modules/notifications/notification.model.js'
import { Job, Application } from '../modules/jobs/job.model.js'
import { JobBid } from '../modules/jobs/jobBid.model.js'
import { Service, ServiceRequest, Inquiry } from '../modules/services/service.model.js'
import { Auction } from '../modules/auctions/auction.model.js'
import { Article, Course, LiveEvent, CommunityEvent, Commission, ApprenticeshipContent } from '../modules/resources/content.model.js'
import { ResourceProgress, CommissionApplication, ApprenticeshipApplication } from '../modules/resources/progress.model.js'
import { RefreshToken } from '../modules/auth/refreshToken.model.js'

import { USERS, FOLLOW_GRAPH } from './data/users.js'
import { PROJECTS, SEED_COMMENTS } from './data/projects.js'
import { JOBS, SERVICES } from './data/hiring.js'
import { SEED_CONVERSATIONS, SEED_NOTIFICATIONS } from './data/inbox.js'
import { seedAuctions } from './data/auctions.js'
import { ARTICLES, COURSES, LIVE_EVENTS, EVENTS, COMMISSIONS, EMPLOYERS, MENTORS, OPEN_POSITIONS, APPRENTICESHIP } from './data/resources.js'

const PASSWORD = process.env.SEED_PASSWORD || 'Password@123'
const oid = () => new mongoose.Types.ObjectId()

const ALL_MODELS = [
  User, Follow, Project, Appreciation, Comment, ProjectView, Moodboard, Conversation, Message, Notification,
  Job, Application, JobBid, Service, ServiceRequest, Inquiry, Auction, Article, Course, LiveEvent, CommunityEvent,
  Commission, ApprenticeshipContent, ResourceProgress, CommissionApplication, ApprenticeshipApplication, RefreshToken,
]

/** Wipe the CreativeHub collections and insert the demo dataset (needs an open connection). */
export async function seedDatabase({ quiet = false } = {}) {
  const log = quiet ? () => {} : (...a) => console.log('  •', ...a)
  if (!quiet) console.log('Seeding CreativeHub…')
  await Promise.all(ALL_MODELS.map((m) => m.deleteMany({})))
  await Promise.all(ALL_MODELS.map((m) => m.syncIndexes()))

  const hash = await bcrypt.hash(PASSWORD, 12)

  // ---- Users ------------------------------------------------------------------------------------
  const uid = {} // frontend id → ObjectId
  USERS.forEach((u) => (uid[u.id] = oid()))
  uid.me = oid()
  const adminId = oid()

  const creators = USERS.map((u) => ({
    _id: uid[u.id],
    name: u.name,
    username: u.username,
    email: `${u.username}@creativehub.demo`,
    password: hash,
    avatar: u.avatar,
    cover: u.cover,
    location: u.location,
    bio: u.bio,
    website: u.website,
    skills: u.skills,
    availableForHire: u.availableForHire,
    pro: u.pro,
    hourlyRate: u.hourlyRate,
    memberSince: u.memberSince,
    onboardingDone: true,
    stats: { views: u.stats.views, appreciations: 0 },
  }))
  const demo = {
    _id: uid.me,
    name: 'Alex Rivera',
    username: 'alex-rivera',
    email: 'alex@creativehub.demo',
    password: hash,
    avatar: 'https://i.pravatar.cc/240?img=68',
    cover: 'https://picsum.photos/seed/cover-alex/1600/420',
    location: 'Pune, India',
    bio: 'Multidisciplinary designer exploring brand, motion and interfaces. This is a demo account.',
    skills: ['Branding', 'UI/UX', 'Motion Graphics'],
    website: 'alexrivera.design',
    onboardingDone: true,
  }
  const admin = { _id: adminId, name: 'CreativeHub Admin', username: 'admin', email: 'admin@creativehub.demo', password: hash, role: 'admin', onboardingDone: true, availableForHire: false }
  await User.insertMany([...creators, demo, admin])
  log(`${creators.length + 2} users`)

  // ---- Follow graph -----------------------------------------------------------------------------
  const seedMe = [['u3', 'me'], ['u6', 'me'], ['u12', 'me'], ['me', 'u1'], ['me', 'u5']]
  const edges = [...new Map([...FOLLOW_GRAPH, ...seedMe].map(([a, b]) => [`${a}>${b}`, [a, b]])).values()]
  await Follow.insertMany(edges.map(([a, b]) => ({ followerId: uid[a], followeeId: uid[b] })))
  const followers = {}
  const following = {}
  edges.forEach(([a, b]) => {
    following[a] = (following[a] || 0) + 1
    followers[b] = (followers[b] || 0) + 1
  })
  await User.bulkWrite(
    Object.keys(uid).map((k) => ({ updateOne: { filter: { _id: uid[k] }, update: { followersCount: followers[k] || 0, followingCount: following[k] || 0 } } })),
  )
  log(`${edges.length} follows`)

  // ---- Projects, comments, appreciations ---------------------------------------------------------
  const pid = {}
  const pslug = {}
  PROJECTS.forEach((p) => {
    pid[p.id] = oid()
    pslug[p.slug] = pid[p.id]
  })
  const commentCount = {}
  SEED_COMMENTS.forEach((c) => (commentCount[c.projectId] = (commentCount[c.projectId] || 0) + 1))
  const myLikes = ['p1', 'p6']

  await Project.insertMany(
    PROJECTS.map((p) => ({
      _id: pid[p.id],
      ownerId: uid[p.ownerId],
      coOwnerIds: (p.coOwnerIds || []).map((id) => uid[id]),
      title: p.title,
      slug: p.slug,
      field: p.field,
      tags: p.tags,
      tools: p.tools,
      cover: p.cover,
      images: p.images.map(({ url, caption }) => ({ url, caption })),
      description: p.description,
      status: p.status,
      visibility: p.visibility,
      matureContent: p.matureContent,
      featured: p.featured,
      bestOf: p.bestOf,
      appreciations: p.baseAppreciations + (myLikes.includes(p.id) ? 1 : 0),
      views: p.views,
      commentsCount: commentCount[p.id] || 0,
      publishedAt: new Date(p.publishedAt),
    })),
  )
  await Comment.insertMany(SEED_COMMENTS.map((c) => ({ projectId: pid[c.projectId], userId: uid[c.userId], text: c.text, createdAt: new Date(c.createdAt), updatedAt: new Date(c.createdAt) })))
  await Appreciation.insertMany(myLikes.map((p) => ({ userId: uid.me, projectId: pid[p] })))

  // Owner appreciation totals = sum of their projects' appreciations
  const totals = {}
  PROJECTS.forEach((p) => (totals[p.ownerId] = (totals[p.ownerId] || 0) + p.baseAppreciations + (myLikes.includes(p.id) ? 1 : 0)))
  await User.bulkWrite(Object.entries(totals).map(([k, n]) => ({ updateOne: { filter: { _id: uid[k] }, update: { 'stats.appreciations': n } } })))
  log(`${PROJECTS.length} projects, ${SEED_COMMENTS.length} comments`)

  // ---- Moodboards (same as the frontend's initial state) ------------------------------------------
  await Moodboard.insertMany([
    { ownerId: uid.u1, name: 'Nordic Identity Inspo', description: 'Calm, typographic brand systems.', isPrivate: false, projectIds: ['p25', 'p26', 'p1', 'p28'].map((p) => pid[p]) },
    { ownerId: uid.u3, name: 'Colour & Joy', description: 'Illustration that makes me smile.', isPrivate: false, projectIds: ['p13', 'p14', 'p16', 'p18', 'p62'].map((p) => pid[p]) },
    { ownerId: uid.me, name: 'Saved for later', description: 'Things I want to study.', isPrivate: true, projectIds: ['p7', 'p44'].map((p) => pid[p]) },
  ])
  log('3 moodboards')

  // ---- Conversations ---------------------------------------------------------------------------------
  for (const c of SEED_CONVERSATIONS) {
    const other = uid[c.participantId]
    const conv = await Conversation.create({
      participantIds: [uid.me, other],
      pairKey: pairKeyOf(uid.me, other),
      unread: { [String(uid.me)]: c.unread },
    })
    const msgs = await Message.insertMany(
      c.messages.map((m) => ({ conversationId: conv._id, senderId: uid[m.from], text: m.text, createdAt: new Date(m.at), updatedAt: new Date(m.at) })),
    )
    const last = msgs.at(-1)
    await Conversation.updateOne({ _id: conv._id }, { lastMessage: { text: last.text, senderId: last.senderId, at: last.createdAt }, updatedAt: last.createdAt }, { timestamps: false })
  }
  log(`${SEED_CONVERSATIONS.length} conversations`)

  // ---- Jobs (seeded board has no poster account) --------------------------------------------------------
  const jid = {}
  JOBS.forEach((j) => (jid[j.id] = oid()))
  await Job.insertMany(
    JOBS.map((j) => ({
      _id: jid[j.id],
      postedBy: null,
      title: j.title,
      field: j.field,
      type: j.type,
      workplace: j.workplace,
      location: j.location,
      extraLocations: j.extraLocations,
      budgetMin: j.budgetMin,
      budgetMax: j.budgetMax,
      salary: j.salary,
      company: j.company,
      companyPro: j.companyPro,
      companyVerified: j.companyVerified,
      logo: j.logo,
      logoStyle: j.logoStyle,
      letterColor: j.letterColor,
      description: j.description,
      responsibilities: j.responsibilities,
      requirements: j.requirements,
      applicants: j.applicants,
      postedAt: new Date(j.postedAt),
    })),
  )

  // A freelance job posted by the demo user, with bids — so the bidding flow can be tried end to end
  const demoJob = await Job.create({
    postedBy: uid.me,
    title: 'Brand Identity for a Specialty Coffee Roastery',
    field: 'branding',
    type: 'Freelance',
    workplace: 'Remote',
    location: 'Remote',
    budgetMin: 1500,
    budgetMax: 3000,
    company: 'Rivera Studio',
    logoStyle: 'letter',
    letterColor: '#8E7CC3',
    description: 'We need a logo, colour palette, type pairing and packaging direction for a small-batch coffee roastery launching in spring.',
    responsibilities: ['Logo and wordmark', 'Colour and type system', 'Bag label direction'],
    requirements: ['Branding portfolio', 'Packaging experience is a plus'],
    bidsCount: 3,
    postedAt: new Date(Date.now() - 6 * 3600e3),
  })
  const bidders = USERS.filter((u) => u.availableForHire).slice(0, 3)
  const notes = ['I’ve done three similar projects this year — portfolio linked on my profile.', 'Can start this week; two concept routes in the first round.', 'Happy to include source files and a short usage guide.']
  await JobBid.insertMany(
    bidders.map((u, i) => ({ jobId: demoJob._id, bidderId: uid[u.id], amount: [1730, 2330, 2850][i], days: [10, 14, 7][i], note: notes[i] })),
  )

  // A finished job where the demo user won the bid (shows up in Dashboard › sales)
  const wonJob = await Job.create({
    postedBy: uid.u12,
    title: 'Motion Toolkit for a Product Launch',
    field: 'motion-graphics',
    type: 'Freelance',
    budgetMin: 800,
    budgetMax: 1600,
    company: 'Oliver Grant Studio',
    description: 'Short animated toolkit (lower thirds, logo sting, transitions) for a product launch campaign.',
    status: 'hired',
    bidsCount: 1,
    hiredAt: new Date(Date.now() - 48 * 3600e3),
    postedAt: new Date(Date.now() - 120 * 3600e3),
  })
  const wonBid = await JobBid.create({
    jobId: wonJob._id,
    bidderId: uid.me,
    amount: 1200,
    days: 9,
    note: 'Motion is my favourite part of brand work — happy to start right away.',
    status: 'accepted',
    decidedAt: wonJob.hiredAt,
    settlement: (({ rate, fee, payout }) => ({ rate, fee, payout }))(feeBreakdown(1200, false)),
  })
  await Job.updateOne({ _id: wonJob._id }, { hiredBidId: wonBid._id })
  log(`${JOBS.length + 2} jobs, 4 bids`)

  // ---- Services ------------------------------------------------------------------------------------------
  await Service.insertMany(
    SERVICES.map((s) => ({
      ownerId: uid[s.ownerId],
      title: s.title,
      field: s.field,
      price: s.price,
      deliveryDays: s.deliveryDays,
      revisions: s.revisions,
      cover: s.cover,
      rating: Number(s.rating),
      reviews: s.reviews,
      description: s.description,
      includes: s.includes,
    })),
  )
  log(`${SERVICES.length} services`)

  // ---- Auctions (end times relative to now) -------------------------------------------------------------------
  const auctions = seedAuctions()
  await Auction.insertMany(
    auctions.map((a) => ({
      sellerId: uid[a.sellerId],
      projectId: pslug[a.projectSlug] || null,
      projectSlug: a.projectSlug,
      title: a.title,
      image: a.image,
      description: a.description,
      startingBid: a.startingBid,
      increment: a.increment,
      endsAt: new Date(a.endsAt),
      bids: a.bids.map((b) => ({ bidderId: uid[b.bidderId], amount: b.amount, at: new Date(b.at) })),
      createdAt: new Date(a.createdAt),
    })),
  )
  log(`${auctions.length} auctions (ended ones are settled when the server starts)`)

  // ---- Notifications for the demo user ------------------------------------------------------------------------
  await Notification.insertMany(
    SEED_NOTIFICATIONS.map((n) => ({
      recipientId: uid.me,
      type: n.type,
      actorId: n.actorId ? uid[n.actorId] : null,
      projectId: n.projectId ? pid[n.projectId] : null,
      jobId: n.jobId ? jid[n.jobId] : null,
      text: n.text || '',
      read: n.read,
      createdAt: new Date(n.at),
      updatedAt: new Date(n.at),
    })),
  )
  log(`${SEED_NOTIFICATIONS.length} notifications`)

  // ---- Resources content ----------------------------------------------------------------------------------------
  await Article.insertMany(ARTICLES.map((a, i) => ({ ...a, quiz: !!a.quiz, order: i })))
  await Course.insertMany(COURSES.map((c, i) => ({ ...c, order: i })))
  await LiveEvent.insertMany(LIVE_EVENTS.map(({ id, ...e }) => ({ key: id, ...e })))
  await CommunityEvent.insertMany(EVENTS.map(({ id, date, ...e }) => ({ key: id, date: new Date(date), ...e })))
  await Commission.insertMany(COMMISSIONS.map(({ id, ...c }) => ({ key: id, ...c })))
  await ApprenticeshipContent.create({
    employers: EMPLOYERS,
    mentors: MENTORS,
    openPositions: OPEN_POSITIONS.map(({ id, ...p }) => ({ key: id, ...p })),
    faq: APPRENTICESHIP.faq,
  })
  log(`${ARTICLES.length} articles, ${COURSES.length} courses, ${LIVE_EVENTS.length} live events, ${COMMISSIONS.length} commissions`)

  if (!quiet) console.log(`\nDone. Sign in with alex@creativehub.demo / ${PASSWORD} (admin: admin@creativehub.demo).`)
  return { password: PASSWORD, adminId, demoId: uid.me, uid }
}

async function main() {
  if (env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
    console.error('Refusing to wipe a production database. Re-run with --force if you really mean it.')
    process.exit(1)
  }
  await connectDB()
  await seedDatabase()
  await disconnectDB()
}

// Run only when executed directly (npm run seed), not when imported by the e2e tests
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch(async (e) => {
    console.error(e)
    await disconnectDB().catch(() => {})
    process.exit(1)
  })
}
