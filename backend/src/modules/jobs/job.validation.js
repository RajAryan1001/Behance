import { z } from 'zod'
import { FIELD_SLUGS } from '../projects/project.model.js'
import { APPLICATION_STATUSES } from './job.model.js'

const csvList = z
  .string()
  .optional()
  .transform((s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []))

export const listJobsQuery = z.object({
  type: z.enum(['freelance', 'full-time', 'all']).default('all'),
  q: z.string().trim().max(100).optional(),
  sort: z.enum(['best', 'recent', 'budget']).default('best'),
  workplace: csvList, // Remote,Hybrid,On-site
  field: csvList,
  company: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
})

const lines = z.union([z.array(z.string().trim().max(300)), z.string()]).transform((v) =>
  (Array.isArray(v) ? v : v.split('\n')).map((s) => s.trim()).filter(Boolean).slice(0, 20),
)

const jobBase = z.object({
  title: z.string().trim().min(3, 'Required').max(140),
  company: z.string().trim().min(1, 'Required').max(100),
  field: z.enum(FIELD_SLUGS),
  type: z.enum(['Freelance', 'Full-Time']),
  workplace: z.enum(['Remote', 'Hybrid', 'On-site']).default('Remote'),
  location: z.string().trim().max(120).optional(),
  budgetMin: z.coerce.number().int().min(1).optional(),
  budgetMax: z.coerce.number().int().min(1).optional(),
  salary: z.string().trim().max(80).optional(),
  description: z.string().trim().min(30, 'Describe the job in at least 30 characters').max(8000),
  responsibilities: lines.optional(),
  requirements: lines.optional(),
  logo: z.string().trim().max(2000).optional(),
  logoStyle: z.enum(['letter', 'icon', 'image']).optional(),
  letterColor: z.string().trim().max(20).optional(),
})

const budgetRules = (j, ctx) => {
  if (j.type === 'Freelance') {
    if (!j.budgetMin) ctx.addIssue({ code: 'custom', path: ['budgetMin'], message: 'Required' })
    if (!j.budgetMax) ctx.addIssue({ code: 'custom', path: ['budgetMax'], message: 'Required' })
    if (j.budgetMin && j.budgetMax && j.budgetMax < j.budgetMin) ctx.addIssue({ code: 'custom', path: ['budgetMax'], message: 'Must be at least the minimum' })
  } else if (j.type === 'Full-Time' && !j.salary) {
    ctx.addIssue({ code: 'custom', path: ['salary'], message: 'Required' })
  }
}

export const createJobSchema = jobBase.superRefine(budgetRules)
export const updateJobSchema = jobBase.partial().extend({ status: z.enum(['open', 'closed']).optional() })

export const applySchema = z.object({
  name: z.string().trim().min(1, 'Required').max(80),
  email: z.string().trim().email('Enter a valid email'),
  portfolio: z.string().trim().min(1, 'Required').max(500),
  rate: z.string().trim().max(60).optional().default(''),
  note: z.string().trim().min(30, 'At least 30 characters').max(4000),
})

export const applicationStatusSchema = z.object({ status: z.enum(APPLICATION_STATUSES) })

export const bidSchema = z.object({
  amount: z.coerce.number().int('Use a whole dollar amount').min(1, 'Use a whole dollar amount'),
  days: z.coerce.number().int().min(1, 'Between 1 and 180 days').max(180, 'Between 1 and 180 days'),
  note: z.string().trim().min(20, 'At least 20 characters').max(2000),
})
