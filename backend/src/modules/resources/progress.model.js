// What a signed-in user has done in Resources: bookmarks, quiz, courses, events, applications.
import mongoose from '../../config/mongoose.js'

const { Schema, Types } = mongoose
const Mixed = Schema.Types.Mixed

const progressSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true, unique: true },
    savedArticles: { type: [String], default: [] }, // article slugs
    quizResult: { type: String, default: null },
    completedCourses: { type: [String], default: [] }, // course slugs
    registeredEvents: { type: [String], default: [] }, // event keys
    joinedCommunity: { type: Boolean, default: false },
    mentorApplication: { type: Mixed, default: null },
    hostRequest: { type: Mixed, default: null },
  },
  { timestamps: true },
)
export const ResourceProgress = mongoose.model('ResourceProgress', progressSchema)

const commissionApplicationSchema = new Schema(
  {
    commissionKey: { type: String, required: true },
    userId: { type: Types.ObjectId, ref: 'User', required: true },
    portfolio: { type: String, required: true, maxlength: 500 },
    pitch: { type: String, required: true, maxlength: 4000 },
    status: { type: String, enum: ['In review', 'Selected', 'Not selected'], default: 'In review' },
  },
  { timestamps: true },
)
commissionApplicationSchema.index({ userId: 1, commissionKey: 1 }, { unique: true })
commissionApplicationSchema.virtual('at').get(function at() { return this.createdAt })
export const CommissionApplication = mongoose.model('CommissionApplication', commissionApplicationSchema)

const apprenticeshipApplicationSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true, unique: true }, // one active application
    positionKey: { type: String, required: true },
    title: { type: String, default: '' },
    employer: { type: String, default: '' },
    status: { type: String, enum: ['Submitted', 'In review', 'Accepted', 'Declined'], default: 'Submitted' },
  },
  { timestamps: true },
)
apprenticeshipApplicationSchema.virtual('at').get(function at() { return this.createdAt })
export const ApprenticeshipApplication = mongoose.model('ApprenticeshipApplication', apprenticeshipApplicationSchema)
