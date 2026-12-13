import { USERS } from './users.js'

// Job board seed data. Freelance listings show a budget (USD range); full-time listings show the company.
// logoStyle mirrors the reference: plain letter avatar, generic "brief" icon, or a company image.
const companies = [
  { name: 'Northwind Studio', city: 'Copenhagen, Denmark', seed: 'northwind', pro: true, verified: true },
  { name: 'Fable & Co.', city: 'London, UK', seed: 'fable', pro: false, verified: true },
  { name: 'Kite Fintech', city: 'Bengaluru, India', seed: 'kite', pro: true, verified: false },
  { name: 'Mango Media', city: 'Mumbai, India', seed: 'mango', pro: false, verified: true },
  { name: 'Atelier Rhea', city: 'Paris, France', seed: 'rhea', pro: true, verified: true },
  { name: 'Pixel Harbor Games', city: 'Montreal, Canada', seed: 'pixel', pro: false, verified: false },
  { name: 'Greenline Energy', city: 'Berlin, Germany', seed: 'greenline', pro: false, verified: true },
  { name: 'Saffron Foods', city: 'Dubai, UAE', seed: 'saffron', pro: true, verified: false },
  { name: 'Hyre', city: 'Manila, Philippines', seed: 'hyre', pro: true, verified: true, extraLocations: 2 },
]

// [title, field, type, workplace, budgetMin, budgetMax | salary, logoStyle, companyIndex]
const roles = [
  ['Remote Data Entry and Organization Project', 'graphic-design', 'Freelance', 'Remote', 1000, 2500, 'letter', 1],
  ['2D Frame-by-Frame Animation Project', 'animation', 'Freelance', 'Remote', 1000, 2500, 'icon', 5],
  ['Copywriting and Translation for Persuasive Target-Language Content', 'advertising', 'Freelance', 'Remote', 1000, 2500, 'image', 3],
  ['Senior Brand Designer', 'branding', 'Full-Time', 'Hybrid', null, '$85k – $110k / year', 'image', 0],
  ['Freelance Motion Designer for Product Launch', 'motion-graphics', 'Freelance', 'Remote', 2500, 5000, 'icon', 2],
  ['Product Designer (Mobile)', 'ui-ux', 'Full-Time', 'On-site', null, '$95k – $130k / year', 'image', 2],
  ["Children's Book Illustrator", 'illustration', 'Freelance', 'Remote', 3000, 6000, 'letter', 4],
  ['Print Designer', 'graphic-design', 'Freelance', 'Remote', 1000, 2500, 'icon', 7],
  ['Paid Media Specialist', 'advertising', 'Full-Time', 'Remote', null, '$45k – $60k / year', 'image', 8],
  ['3D Generalist — Product Renders', '3d-art', 'Freelance', 'Remote', 2500, 5000, 'image', 5],
  ['Junior Graphic Designer', 'graphic-design', 'Full-Time', 'On-site', null, '$40k – $55k / year', 'image', 3],
  ['Logo Design for Organic Tea Brand', 'branding', 'Freelance', 'Remote', 500, 1000, 'letter', 7],
  ['Campaign Art Director', 'advertising', 'Full-Time', 'Hybrid', null, '$90k – $120k / year', 'image', 1],
  ['Webflow Designer for Marketing Site', 'web-design', 'Freelance', 'Remote', 1000, 2500, 'icon', 2],
  ['Fashion Photographer — SS27 Lookbook', 'photography', 'Freelance', 'On-site', 1500, 3000, 'image', 4],
  ['UX Researcher', 'ui-ux', 'Full-Time', 'Remote', null, '$80k – $105k / year', 'image', 0],
  ['Packaging Design for Snack Range', 'branding', 'Freelance', 'Remote', 2500, 5000, 'letter', 7],
  ['2D Character Animator', 'animation', 'Freelance', 'Remote', 1000, 2500, 'icon', 5],
  ['Architectural Visualiser', 'architecture', 'Full-Time', 'On-site', null, '$60k – $80k / year', 'image', 6],
  ['Industrial Designer', 'product-design', 'Full-Time', 'Hybrid', null, '$75k – $95k / year', 'image', 0],
  ['YouTube Thumbnail Designer', 'graphic-design', 'Freelance', 'Remote', 500, 1000, 'letter', 3],
  ['Pitch Deck Redesign', 'graphic-design', 'Freelance', 'Remote', 1000, 2500, 'icon', 2],
  ['Social Media Video Editor', 'motion-graphics', 'Full-Time', 'Remote', null, '$35k – $50k / year', 'image', 8],
  ['Landing Page UI for SaaS Launch', 'web-design', 'Freelance', 'Remote', 2500, 5000, 'letter', 6],
]

const LETTER_COLORS = ['#7C8B97', '#8E7CC3', '#6AA2B8', '#C38E7C', '#7CA88E']

export const JOBS = roles.map(([title, field, type, workplace, min, maxOrSalary, logoStyle, ci], i) => {
  const c = companies[ci]
  const freelance = type === 'Freelance'
  return {
    id: `j${i + 1}`,
    title,
    field,
    type,
    workplace,
    budgetMin: freelance ? min : null,
    budgetMax: freelance ? maxOrSalary : null,
    salary: freelance ? null : maxOrSalary,
    budget: freelance ? `US$ ${min.toLocaleString('en-US')}-${maxOrSalary.toLocaleString('en-US')}` : maxOrSalary,
    company: c.name,
    companyPro: c.pro,
    companyVerified: c.verified,
    location: workplace === 'Remote' && freelance ? 'Remote' : c.city,
    extraLocations: c.extraLocations || 0,
    logoStyle,
    letterColor: LETTER_COLORS[i % LETTER_COLORS.length],
    logo: `https://picsum.photos/seed/logo-${c.seed}-${i}/120/120`,
    postedAt: new Date(Date.now() - (i * 7 + 2) * 3600e3).toISOString(),
    description: freelance
      ? `We're looking for a skilled freelancer to help with "${title}". The project is fully scoped, with a clear brief, references and a fast feedback loop. Share relevant portfolio work when you apply.`
      : `${c.name} is looking for a ${title.toLowerCase()} to join an ambitious creative team. You will own projects end-to-end, collaborate with strategists and engineers, and help shape a visual language used by millions of people.`,
    responsibilities: [
      'Lead concepts from first sketch to final delivery',
      'Present work clearly to stakeholders and iterate on feedback',
      'Maintain consistency across touchpoints and formats',
      'Collaborate with writers, developers and producers',
    ],
    requirements: [
      'A portfolio that shows strong craft and clear thinking',
      `${2 + (i % 5)}+ years of relevant experience`,
      'Excellent communication in English',
      'Comfort working with modern creative tools',
    ],
    applicants: 12 + ((i * 13) % 140),
  }
})

const serviceTitles = [
  ['Logo & Brand Identity Design', 'branding', 450, 7],
  ['Custom Illustration for Books', 'illustration', 600, 14],
  ['Mobile App UI Design (10 screens)', 'ui-ux', 1200, 10],
  ['Product Photography (20 images)', 'photography', 380, 5],
  ['Logo Animation (5–10s)', 'motion-graphics', 250, 4],
  ['Photorealistic 3D Product Render', '3d-art', 320, 6],
  ['Landing Page Design', 'web-design', 700, 7],
  ['Poster & Event Graphics', 'graphic-design', 180, 3],
  ['Architectural Rendering (3 views)', 'architecture', 550, 8],
  ['Social Media Campaign Concepts', 'advertising', 800, 10],
  ['Fashion Illustration Set', 'fashion', 300, 6],
  ['Explainer Animation (60s)', 'animation', 1500, 21],
  ['Packaging Design', 'branding', 650, 10],
  ['Webflow Site Build', 'web-design', 1800, 14],
  ['Editorial Spot Illustrations', 'illustration', 220, 4],
  ['Industrial Design Concept Sketches', 'product-design', 520, 9],
  ['Logo and Branding Essentials', 'branding', 700, 30],
  ['Brand Identity Package', 'branding', 1400, 28],
  ['Motion Design & Video', 'animation', 400, 5],
  ['Full Branding + Brand Guideline', 'branding', 2200, 25],
  ['Product Photography (10 shots)', 'photography', 350, 6],
  ['Social Media Templates Pack', 'graphic-design', 250, 4],
  ['Logo Animation (10s)', 'motion-graphics', 300, 5],
  ['Children’s Book Character Design', 'illustration', 480, 12],
  ['Landing Page UI + Prototype', 'ui-ux', 900, 10],
]

const ownerForField = (field, i) => {
  const matches = USERS.filter((u) => u.skills.some((s) => s.toLowerCase().replace(/[^a-z0-9]/g, '').includes(field.replace(/-/g, '').slice(0, 5))))
  return (matches[i % (matches.length || 1)] || USERS[i % USERS.length]).id
}

export const SERVICES = serviceTitles.map(([title, field, price, days], i) => ({
  id: `s${i + 1}`,
  title,
  field,
  price,
  deliveryDays: days,
  revisions: 2 + (i % 3),
  ownerId: ownerForField(field, i),
  cover: `https://picsum.photos/seed/svc-${i}/808/632`,
  rating: (4.5 + ((i * 7) % 5) / 10).toFixed(1),
  reviews: 8 + ((i * 11) % 90),
  description: 'A focused, fixed-scope service with clear deliverables, a kickoff call, and source files on completion. Perfect for teams who want high-quality creative work without a long agency process.',
  includes: ['Kickoff call & brief review', 'Initial concepts', 'Revision rounds', 'Final source files', 'Commercial usage rights'],
}))
