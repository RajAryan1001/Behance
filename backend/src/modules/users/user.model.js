import mongoose from '../../config/mongoose.js'
import bcrypt from 'bcryptjs'

const { Schema, Types } = mongoose

/** Fields safe to show to anyone (cards, comments, profile headers). */
export const PUBLIC_USER_FIELDS =
  'name username avatar cover location bio website skills availableForHire pro proUntil hourlyRate memberSince followersCount followingCount stats'

const settingsSchema = new Schema(
  {
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
    emailNotifications: { type: Boolean, default: true },
    notifyOnFollow: { type: Boolean, default: true },
    notifyOnAppreciate: { type: Boolean, default: true },
    notifyOnComment: { type: Boolean, default: true },
    notifyOnMessage: { type: Boolean, default: true },
    showMatureContent: { type: Boolean, default: false },
    gridLayout: { type: String, default: 'comfortable' },
    cookies: { type: Schema.Types.Mixed, default: { necessary: true, analytics: false, marketing: false } },
  },
  { _id: false },
)

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true, match: /^[a-z0-9-]{3,30}$/ },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false, private: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },

    avatar: { type: String, default: '' },
    cover: { type: String, default: '' },
    location: { type: String, default: '', maxlength: 120 },
    bio: { type: String, default: '', maxlength: 600 },
    website: { type: String, default: '', maxlength: 200 },
    skills: { type: [String], default: [] },
    availableForHire: { type: Boolean, default: true },
    hourlyRate: { type: Number, default: 50, min: 0 },
    memberSince: { type: Number, default: () => new Date().getFullYear() },
    onboardingDone: { type: Boolean, default: false },

    // CreativeHub Pro (0% platform fee). proUntil = null means no expiry.
    pro: { type: Boolean, default: false },
    proUntil: { type: Date, default: null },

    // Denormalised counters, kept in sync by the services that change them
    followersCount: { type: Number, default: 0 },
    followingCount: { type: Number, default: 0 },
    stats: {
      views: { type: Number, default: 0 },
      appreciations: { type: Number, default: 0 },
    },

    // Private bookmarks / flags
    savedJobs: { type: [{ type: Types.ObjectId, ref: 'Job' }], default: [], private: true },
    savedCreatives: { type: [{ type: Types.ObjectId, ref: 'User' }], default: [], private: true },
    payoutsConnected: { type: Boolean, default: false, private: true },
    settings: { type: settingsSchema, default: () => ({}), private: true },

    // Auth internals (never serialised)
    passwordChangedAt: { type: Date, select: false, private: true },
    passwordReset: {
      otpHash: { type: String, select: false, private: true },
      expiresAt: { type: Date, select: false, private: true },
      attempts: { type: Number, default: 0, select: false, private: true },
    },
    deletedAt: { type: Date, default: null, private: true },
  },
  { timestamps: true },
)

userSchema.index({ name: 'text', username: 'text', skills: 'text', bio: 'text' })
userSchema.index({ availableForHire: 1, followersCount: -1 })

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return
  this.password = await bcrypt.hash(this.password, 12)
  if (!this.isNew) this.passwordChangedAt = new Date()
})

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password)
}

/** The signed-in user's own view: public fields + email, settings, bookmarks. */
userSchema.methods.toSelf = function toSelf() {
  const o = this.toJSON()
  return {
    ...o,
    email: this.email,
    role: this.role,
    settings: this.settings,
    savedJobs: (this.savedJobs || []).map(String),
    savedCreatives: (this.savedCreatives || []).map(String),
    payoutsConnected: this.payoutsConnected,
    onboardingDone: this.onboardingDone,
  }
}

// Email is personal data: hide it from public JSON (toSelf adds it back for the owner)
userSchema.path('email').options.private = true

export const User = mongoose.model('User', userSchema)
