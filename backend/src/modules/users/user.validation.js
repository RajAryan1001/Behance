import { z } from 'zod'

const url = z.string().trim().max(500)

export const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .transform((s) => s.replace(/[^a-z0-9-]/g, ''))
      .pipe(z.string().min(3, 'At least 3 letters or numbers').max(30)),
    avatar: url,
    cover: url,
    location: z.string().trim().max(120),
    bio: z.string().trim().max(600),
    website: z.string().trim().max(200),
    skills: z.array(z.string().trim().min(1).max(40)).max(15),
    availableForHire: z.boolean(),
    hourlyRate: z.coerce.number().min(0).max(10000),
  })
  .partial()

export const settingsSchema = z
  .object({
    theme: z.enum(['light', 'dark', 'system']),
    emailNotifications: z.boolean(),
    notifyOnFollow: z.boolean(),
    notifyOnAppreciate: z.boolean(),
    notifyOnComment: z.boolean(),
    notifyOnMessage: z.boolean(),
    showMatureContent: z.boolean(),
    gridLayout: z.string().max(30),
    cookies: z.record(z.boolean()),
  })
  .partial()

export const deleteAccountSchema = z.object({ password: z.string().min(1, 'Enter your password to confirm') })

export const listCreatorsQuery = z.object({
  q: z.string().trim().max(100).optional(),
  skill: z.string().trim().max(60).optional(),
  location: z.string().trim().max(100).optional(),
  available: z.enum(['true', 'false']).optional(),
  sort: z.enum(['popular', 'recent', 'name']).default('popular'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(24),
})

export const freelancersQuery = z.object({
  q: z.string().trim().max(100).optional(),
  field: z.string().trim().max(60).optional(),
  skill: z.string().trim().max(60).optional(),
  country: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  minRate: z.coerce.number().min(0).optional(),
  maxRate: z.coerce.number().min(0).optional(),
  sort: z.enum(['recommended', 'followers', 'rate-low', 'rate-high', 'recent']).default('recommended'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(20),
})
