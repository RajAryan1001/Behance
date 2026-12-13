// Editorial content for the Resources section (seeded; editable by admins).
// Items keep the frontend's human-readable keys (`slug` / `key`) so existing URLs keep working.
import mongoose from '../../config/mongoose.js'

const { Schema } = mongoose
const Mixed = Schema.Types.Mixed

const articleSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    excerpt: { type: String, default: '' },
    category: { type: String, default: 'Career', index: true },
    readMins: { type: Number, default: 5 },
    quiz: { type: Boolean, default: false },
    image: { type: String, default: '' },
    body: { type: [String], default: [] },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
)
export const Article = mongoose.model('Article', articleSchema)

const courseSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    parts: { type: Number, default: 1 },
    minutes: { type: Number, default: 0 },
    host: { type: String, default: '' },
    image: { type: String, default: '' },
    chapters: { type: [String], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
)
export const Course = mongoose.model('Course', courseSchema)

// Live-stream replays
const liveEventSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    date: { type: String, default: '' },
    duration: { type: String, default: '' },
    views: { type: Number, default: 0 },
    tool: { type: String, default: '' },
    host: { type: String, default: '' },
    image: { type: String, default: '' },
  },
  { timestamps: true },
)
export const LiveEvent = mongoose.model('LiveEvent', liveEventSchema)

// Upcoming community events people can register for
const eventSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    date: { type: Date, required: true },
    mode: { type: String, default: 'Virtual' },
    host: { type: String, default: '' },
    registrations: { type: Number, default: 0 },
  },
  { timestamps: true },
)
export const CommunityEvent = mongoose.model('CommunityEvent', eventSchema)

export const COMMISSION_CATEGORIES = ['graphicDesign', 'drawingIllustration', 'photographyEditing', 'videoEditing']

// Commissioned project briefs
const commissionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    category: { type: String, enum: COMMISSION_CATEGORIES, required: true },
    title: { type: String, required: true },
    budget: { type: Number, required: true },
    timeframe: { type: String, default: '' },
    team: { type: String, default: '' },
    status: { type: String, enum: ['open', 'filled'], default: 'open' },
    overview: { type: String, default: '' },
    theme: { type: String, default: '' },
    audience: { type: String, default: '' },
    deliverables: { type: [String], default: [] },
    applicationsCount: { type: Number, default: 0 },
  },
  { timestamps: true },
)
export const Commission = mongoose.model('Commission', commissionSchema)

// Creative Apprenticeship page: one document holding employers, mentors, positions and FAQ
const apprenticeshipSchema = new Schema(
  {
    singleton: { type: String, default: 'apprenticeship', unique: true },
    employers: { type: [Mixed], default: [] },
    mentors: { type: [Mixed], default: [] },
    openPositions: { type: [{ key: String, title: String, employer: String, location: String, pay: String }], default: [] },
    faq: { type: [[String]], default: [] },
  },
  { timestamps: true },
)
export const ApprenticeshipContent = mongoose.model('ApprenticeshipContent', apprenticeshipSchema)
