import { Router } from 'express'
import { env } from '../../config/env.js'
import { ok } from '../../utils/response.js'
import { AUCTION_DURATIONS, FIELDS, SORT_OPTIONS, TOOLS } from './meta.data.js'

const r = Router()

// GET /api/meta — taxonomies + marketplace constants the UI needs
r.get('/', (_req, res) =>
  ok(res, {
    fields: FIELDS,
    tools: TOOLS,
    sortOptions: SORT_OPTIONS,
    auctionDurations: AUCTION_DURATIONS,
    platformFeeRate: env.PLATFORM_FEE_RATE,
    proFeeRate: 0,
    proTrialDays: env.PRO_TRIAL_DAYS,
  }),
)

export default r
