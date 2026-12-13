// Seed artwork auctions (fictional, demo creators). End times are relative to first load.
import { PROJECTS } from './projects.js'

const HOUR = 3600 * 1000
const pick = (i) => PROJECTS[(i * 7) % PROJECTS.length]

// [hoursFromNow, startingBid, increment, bids: [bidderId, amount, hoursAgo], rival bidder (counters once when outbid)]
const PLAN = [
  [5, 120, 10, [['u3', 120, 20], ['u8', 140, 9], ['u5', 160, 2]], 'u5'],
  [27, 300, 25, [['u2', 300, 30], ['u11', 350, 6]], 'u11'],
  [0.75, 80, 5, [['u6', 80, 40], ['u9', 95, 12], ['u6', 110, 1]], 'u9'],
  [72, 500, 50, [], null],
  [50, 220, 20, [['u14', 240, 3]], 'u14'],
  [-6, 150, 10, [['u4', 150, 50], ['u12', 190, 30], ['u4', 230, 8]], null], // already ended — sold
  [120, 60, 5, [['u7', 60, 4]], 'u7'],
  [-30, 400, 50, [], null], // ended without bids
]

export const seedAuctions = (now = Date.now()) =>
  PLAN.map(([hours, startingBid, increment, bids, rival], i) => {
    const p = pick(i + 1)
    const notSeller = (id) => (id && id === p.ownerId ? (id === 'u1' ? 'u2' : 'u1') : id) // a seller never bids on their own lot
    return {
      id: `auc${i + 1}`,
      projectSlug: p.slug,
      title: p.title,
      image: p.cover,
      description: `Original artwork from “${p.title}”. The winning bidder receives a high-resolution file and a personal-use licence (demo).`,
      sellerId: p.ownerId,
      startingBid,
      increment,
      createdAt: new Date(now - 4 * 24 * HOUR).toISOString(),
      endsAt: new Date(now + hours * HOUR).toISOString(),
      rival: notSeller(rival),
      bids: bids.map(([bidderId, amount, ago], j) => ({ id: `auc${i + 1}-b${j + 1}`, bidderId: notSeller(bidderId), amount, at: new Date(now - ago * HOUR).toISOString() })),
    }
  })

export const AUCTION_DURATIONS = [
  [1, '1 hour'],
  [24, '1 day'],
  [72, '3 days'],
  [168, '7 days'],
]
