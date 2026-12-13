import { USERS } from './users.js'
import { FIELDS, TOOLS } from './fields.js'
import { slugify } from './format.js'

// Titles per field. Owners are assigned to creators whose skills fit.
const TITLES = {
  'graphic-design': ['Fjord Jazz Festival Posters', 'Brutal Grid — Type Specimen', 'Signal: Exhibition Identity', 'Annual Report 2026 for Verde Bank', 'Swiss Posters Vol. III', 'Modular Calendar System'],
  'ui-ux': ['Pulse — Personal Finance App', 'Atlas Travel Planner iOS', 'Ledger SaaS Dashboard', 'Healthbridge Patient Portal', 'Commute: Transit App Redesign', 'Orbit Design System 2.0'],
  illustration: ['Moments — Children\'s Book', 'Folk Tale Week 2026', 'The Night Market', 'Botanical Field Guide', 'Editorial Illustrations for The Weekly', 'Ocean Friends Mural'],
  photography: ['Concrete Poetry — Brutalist Lisbon', 'Still Life with Citrus', 'Nairobi Portraits', 'Patagonia in Blue Hour', 'Kyoto After Rain', 'Desert Modernism'],
  branding: ['Sécateur — Wine Bar Identity', 'Pizza Nonna Branding', 'Luum Textiles Brand Strategy', 'Nordlys Coffee Roasters', 'Bloom Skincare Identity', 'Kiln Ceramics Studio'],
  animation: ['Batty\'s Song — Animated Short', 'Mascot Character Loops', 'The Lighthouse Keeper', 'Explainer for Greenline Energy', 'Frame by Frame: Rain', 'Sketchbook Animatics'],
  'motion-graphics': ['Medallia Experience \'26 Titles', 'Kinetic Type Reel', 'Fluid Logo Animations', 'Broadcast Package for Sport One', 'Product Launch Film — Aero Buds', 'Liquid Loops'],
  '3d-art': ['Isometric Tiny Worlds', 'Chrome Florals', 'Sneaker Concept Renders', 'Cozy Room Dioramas', 'Glass Morphology Study', 'Toy Robots Collection'],
  architecture: ['Timber House on the Lake', 'Library of Light', 'Coastal Pavilion Competition', 'Adaptive Reuse: Old Mill Lofts', 'Minimal Courtyard Residence', 'Urban Market Hall'],
  'product-design': ['Ritual Tea Kettle', 'Modular Desk Lamp', 'Ceramic Speaker Concept', 'E-bike for City Commuters', 'Kid-safe Kitchen Tools', 'Recycled Ocean Plastic Chair'],
  fashion: ['Monsoon SS27 Collection', 'Textile Prints: Wild Garden', 'Slow Fashion Lookbook', 'Denim Reimagined', 'Streetwear Capsule — Neon Tokyo', 'Bridal Couture Sketches'],
  advertising: ['Make It Count — Running Campaign', 'Ramadan Nights Campaign', 'Out-of-Home for Fresh Market', 'Banking for Humans', 'Save the Bees Awareness', 'Holiday Spot for CocoaCo'],
  'web-design': ['Grain Bakery Website', 'Portfolio for Atelier Rhea', 'Fintech Landing Page', 'Museum of Sound Microsite', 'Hotel Alba Booking Experience', 'Eco Store E-commerce'],
}

const TAG_POOL = {
  'graphic-design': ['poster', 'typography', 'layout', 'print'],
  'ui-ux': ['app', 'mobile', 'dashboard', 'product design', 'figma'],
  illustration: ['character', 'kids', 'editorial', 'colorful'],
  photography: ['architecture', 'portrait', 'travel', 'film'],
  branding: ['logo', 'identity', 'packaging', 'visual identity'],
  animation: ['2d', 'character', 'short film', 'loop'],
  'motion-graphics': ['kinetic type', 'titles', 'broadcast', 'loop'],
  '3d-art': ['blender', 'render', 'isometric', 'cgi'],
  architecture: ['residential', 'visualisation', 'interior', 'competition'],
  'product-design': ['industrial design', 'cmf', 'prototype', 'furniture'],
  fashion: ['lookbook', 'textile', 'collection', 'styling'],
  advertising: ['campaign', 'ooh', 'social', 'copywriting'],
  'web-design': ['website', 'landing page', 'webflow', 'e-commerce'],
}

const OWNER_HINT = {
  'graphic-design': ['diego-alvarez', 'yuki-tanaka', 'nadia-haddad', 'ravi-mehta'],
  'ui-ux': ['lucas-fontaine', 'priya-raman', 'noah-fischer', 'zoe-chen'],
  illustration: ['amara-okafor', 'lena-novak', 'hana-kim'],
  photography: ['sofia-marquez', 'aisha-bello', 'isabel-costa'],
  branding: ['mira-solberg', 'studio-north', 'ravi-mehta', 'nadia-haddad'],
  animation: ['marco-bellini', 'kenji-arata'],
  'motion-graphics': ['kenji-arata', 'sam-carter'],
  '3d-art': ['tomasz-wolski', 'sam-carter'],
  architecture: ['elena-voss'],
  'product-design': ['finn-larsen', 'noah-fischer'],
  fashion: ['hana-kim', 'isabel-costa'],
  advertising: ['oliver-grant', 'layla-hassan'],
  'web-design': ['zoe-chen', 'studio-north', 'noah-fischer'],
}

const DESCRIPTIONS = [
  'This project started with a simple question: how can a visual system feel both timeless and alive? We explored dozens of directions before landing on a language built from restraint, rhythm and a single confident accent colour.',
  'A self-initiated exploration into texture, light and composition. Every frame was built to stand alone while still contributing to the larger story.',
  'Created in close collaboration with the client team over twelve weeks. The brief asked for clarity and warmth; the result is a flexible toolkit that scales from tiny app icons to large-format print.',
  'An ongoing personal series. I wanted to slow down and observe details that usually go unnoticed — the result is quiet, a little nostalgic and full of small surprises.',
]

const userByUsername = Object.fromEntries(USERS.map((u) => [u.username, u]))
// Seed dates are relative to "now" so the demo always feels fresh.
const BASE_DATE = Date.now() - 1000 * 60 * 60 * 20

let counter = 0
export const PROJECTS = FIELDS.flatMap((field) =>
  TITLES[field.slug].map((title, i) => {
    counter += 1
    const n = counter
    const owners = OWNER_HINT[field.slug]
    const owner = userByUsername[owners[i % owners.length]]
    const slug = `${slugify(title)}-${n}`
    const imageCount = 4 + (n % 3)
    return {
      id: `p${n}`,
      slug,
      title,
      ownerId: owner.id,
      field: field.slug,
      tags: TAG_POOL[field.slug].slice(0, 2 + (n % 3)),
      tools: [TOOLS[n % TOOLS.length], TOOLS[(n * 7) % TOOLS.length]].filter((v, k, a) => a.indexOf(v) === k),
      cover: `https://picsum.photos/seed/ch-${field.slug}-${i}/808/632`,
      images: Array.from({ length: imageCount }, (_, k) => ({
        id: `p${n}-img${k}`,
        url: `https://picsum.photos/seed/ch-${field.slug}-${i}-${k}/1400/${k % 2 ? 1000 : 900}`,
        caption: k === 0 ? 'Overview' : '',
      })),
      description: DESCRIPTIONS[n % DESCRIPTIONS.length],
      baseAppreciations: Math.round(40 + ((n * 977) % 2600)),
      views: Math.round(400 + ((n * 5311) % 38000)),
      publishedAt: new Date(BASE_DATE - n * 1000 * 60 * 60 * 31).toISOString(),
      coOwnerIds: n % 3 === 1 ? [USERS[(n * 7) % USERS.length].id, USERS[(n * 11 + 3) % USERS.length].id].filter((id) => id !== owner.id) : [],
      featured: n % 4 === 0,
      bestOf: n % 5 === 0,
      status: 'published',
      visibility: 'public',
      matureContent: false,
    }
  }),
)

// A few seed comments
export const SEED_COMMENTS = PROJECTS.slice(0, 40).flatMap((p, i) => {
  const authors = [USERS[(i + 3) % USERS.length], USERS[(i + 9) % USERS.length]]
  const lines = ['Stunning work, the colour palette is perfect 👏', 'Love the attention to detail here!', 'This is so clean. What typeface is that?', 'Saved to my moodboard — beautiful.']
  return authors.map((a, k) => ({
    id: `c-${p.id}-${k}`,
    projectId: p.id,
    userId: a.id,
    text: lines[(i + k) % lines.length],
    createdAt: new Date(new Date(p.publishedAt).getTime() + (k + 1) * 3600e3 * 5).toISOString(),
  }))
})
