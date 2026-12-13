import { z } from 'zod'
import { FIELD_SLUGS } from './project.model.js'

const image = z.object({ url: z.string().trim().min(1).max(2000), caption: z.string().trim().max(300).optional().default('') })

const base = {
  title: z.string().trim().min(1, 'Add a title').max(120),
  field: z.enum(FIELD_SLUGS, { message: 'Pick a creative field' }),
  tags: z.array(z.string().trim().toLowerCase().min(1).max(40)).max(20),
  tools: z.array(z.string().trim().min(1).max(40)).max(20),
  cover: z.string().trim().max(2000),
  images: z.array(image).max(12, 'Up to 12 images per project'),
  description: z.string().trim().max(5000),
  status: z.enum(['draft', 'published']),
  visibility: z.enum(['public', 'private']),
  matureContent: z.boolean(),
  coOwnerIds: z.array(z.string()).max(5),
}

const publishRules = (p, ctx) => {
  if (p.status !== 'published') return
  if (!p.images?.length && !p.cover) ctx.addIssue({ code: 'custom', path: ['images'], message: 'Add at least one image before publishing' })
}

export const createProjectSchema = z
  .object(base)
  .partial() // title/field fall back to 'Untitled' / 'graphic-design' in the service
  .superRefine(publishRules)

export const updateProjectSchema = z.object(base).partial()

export const listProjectsQuery = z.object({
  tab: z.enum(['for-you', 'best', 'featured', 'appreciated', 'viewed', 'recent']).optional(),
  sort: z.enum(['recommended', 'appreciated', 'viewed', 'recent', 'discussed']).optional(),
  field: z.string().trim().max(60).optional(),
  tool: z.string().trim().max(60).optional(),
  tag: z.string().trim().max(60).optional(),
  location: z.string().trim().max(100).optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
})

export const commentSchema = z.object({ text: z.string().trim().min(1, 'Write a comment').max(2000) })

export const adminFlagsSchema = z.object({ featured: z.boolean(), bestOf: z.boolean() }).partial()
