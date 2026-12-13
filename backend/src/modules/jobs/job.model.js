import mongoose from '../../config/mongoose.js'
import { PUBLIC_USER_FIELDS } from '../users/user.model.js'
import { FIELD_SLUGS } from '../projects/project.model.js'

const { Schema, Types } = mongoose

const jobSchema = new Schema(
  {
    // null for the seeded job board (companies without an account)
    postedBy: { type: Types.ObjectId, ref: 'User', default: null, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    field: { type: String, enum: FIELD_SLUGS, required: true },
    type: { type: String, enum: ['Freelance', 'Full-Time'], required: true },
    workplace: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'Remote' },
    location: { type: String, default: 'Remote', maxlength: 120 },
    extraLocations: { type: Number, default: 0 },

    // Freelance: budget range in whole USD. Full-time: free-text salary.
    budgetMin: { type: Number, default: null, min: 0 },
    budgetMax: { type: Number, default: null, min: 0 },
    salary: { type: String, default: null, maxlength: 80 },

    company: { type: String, required: true, trim: true, maxlength: 100 },
    companyPro: { type: Boolean, default: false },
    companyVerified: { type: Boolean, default: false },
    logo: { type: String, default: '' },
    logoStyle: { type: String, enum: ['letter', 'icon', 'image'], default: 'letter' },
    letterColor: { type: String, default: '#8E7CC3' },

    description: { type: String, default: '', maxlength: 8000 },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },

    applicants: { type: Number, default: 0, min: 0 },
    bidsCount: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['open', 'closed', 'hired'], default: 'open' },
    hiredBidId: { type: Types.ObjectId, ref: 'JobBid', default: null },
    hiredAt: { type: Date, default: null },
    postedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

jobSchema.index({ status: 1, type: 1, postedAt: -1 })
jobSchema.index({ status: 1, field: 1 })
jobSchema.index({ title: 'text', description: 'text', company: 'text' })

// Display string the frontend already uses: "US$ 1,000-2,500" or the salary text
jobSchema.virtual('budget').get(function budget() {
  if (this.type === 'Freelance' && this.budgetMin != null && this.budgetMax != null) {
    return `US$ ${this.budgetMin.toLocaleString('en-US')}-${this.budgetMax.toLocaleString('en-US')}`
  }
  return this.salary || ''
})
jobSchema.virtual('poster', { ref: 'User', localField: 'postedBy', foreignField: '_id', justOne: true })

export const populatePoster = { path: 'poster', select: PUBLIC_USER_FIELDS }
export const Job = mongoose.model('Job', jobSchema)

// ---- Applications --------------------------------------------------------------------------------
export const APPLICATION_STATUSES = ['Submitted', 'Viewed', 'Shortlisted', 'Rejected', 'Hired']

const applicationSchema = new Schema(
  {
    jobId: { type: Types.ObjectId, ref: 'Job', required: true },
    applicantId: { type: Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, maxlength: 80 },
    email: { type: String, required: true, maxlength: 200 },
    portfolio: { type: String, required: true, maxlength: 500 },
    rate: { type: String, default: '', maxlength: 60 },
    note: { type: String, required: true, maxlength: 4000 },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Submitted' },
  },
  { timestamps: true },
)
applicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true })
applicationSchema.index({ applicantId: 1, createdAt: -1 })
applicationSchema.virtual('at').get(function at() { return this.createdAt })
applicationSchema.virtual('applicant', { ref: 'User', localField: 'applicantId', foreignField: '_id', justOne: true })
applicationSchema.virtual('job', { ref: 'Job', localField: 'jobId', foreignField: '_id', justOne: true })

export const Application = mongoose.model('Application', applicationSchema)
