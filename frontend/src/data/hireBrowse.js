// Taxonomy + pure builders for Hire › Browse Freelancers / Creative Services.
// Entity data is NOT read here: the builders receive users, projects and services from Redux
// selectors (see features/hiring/hireSelectors.js), so profiles always reflect live state.

const slug = (s) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// Category taxonomy (generic creative-service names), grouped as in the reference sidebar.
export const CATEGORY_GROUPS = [
  ['Graphic Design', ['Logo Design', 'Stationery Design', 'Fonts & Typography', 'Branding Services', 'Book Design', 'Packaging Design', 'Album Cover Design', 'Signage Design', 'Invitation Design', 'T-Shirt & Merchandise', 'Flyer & Brochure Design', 'Poster Design', 'Identity Design', 'Brand Guidelines']],
  ['Web & App Design', ['Website Design', 'App Design', 'UI/UX Design', 'Landing Page Design', 'Icon Design']],
  ['Drawing & Illustration', ['Illustrations', 'Portraits', 'Comics & Character Design', 'Fashion Design', 'Pattern Design', 'Storyboards', 'Tattoo Design', '3D Illustration', "Children's Illustration"]],
  ['Marketing Design', ['Social Media Design', 'Presentation Design', 'Infographic Design', 'Resume Design', 'Copywriting']],
  ['Photography & Editing', ['Product Photography', 'Landscape Photography', 'Image Editing & Retouching', 'Portrait Photography']],
  ['Architecture & Interior Design', ['Architecture & Interior Design', 'Landscape Design']],
  ['Product & Game Design', ['Industrial Design', 'Graphics for Streamers', 'Game Design']],
  ['Career & Learning', ['Creative Tool Coaching', 'Mentorship & Career Advice']],
  ['3D', ['Modeling Projects', 'Architecture Renderings']],
  ['Audio & Music', ['Music Composition & Production', 'Sound Design']],
  ['Animation & Motion Graphics', ['Animated Gifs', 'Logo Animation', 'Motion Graphics']],
  ['Video Production & Editing', ['Video Production & Editing', 'Explainer Videos', 'Short Video Ads']],
].map(([label, items]) => ({ label, items: items.map((name) => ({ name, slug: slug(name) })) }))

export const POPULAR_CATEGORIES = ['Logo Design', 'Branding Services', 'Social Media Design', 'Website Design', 'Illustrations', 'Packaging Design', 'Landing Page Design', 'UI/UX Design', 'Architecture & Interior Design'].map((name) => ({ name, slug: slug(name) }))

// Unique ordered list used by the image chip strip
export const ALL_CATEGORIES = [...new Map(CATEGORY_GROUPS.flatMap((g) => g.items).map((c) => [c.slug, c])).values()]
export const categoryBySlug = (s) => ALL_CATEGORIES.find((c) => c.slug === s)
export const categoryImage = (s) => `https://picsum.photos/seed/hirecat-${s}/400/120`

export const POPULAR_TOOLS = ['Photoshop', 'Illustrator', 'InDesign', 'After Effects', 'Lightroom', 'Figma', 'Blender', 'Procreate', 'Cinema 4D', 'Premiere Pro', 'Webflow', 'Sketch', 'Affinity Designer', 'DaVinci Resolve', 'Wacom Tablet']

// Skill → categories the creator can be hired for
const SKILL_CATS = {
  Branding: ['branding-services', 'logo-design', 'identity-design', 'brand-guidelines', 'stationery-design'],
  Typography: ['fonts-and-typography', 'logo-design', 'poster-design'],
  Packaging: ['packaging-design', 'branding-services'],
  'Motion Graphics': ['motion-graphics', 'logo-animation', 'animated-gifs', 'explainer-videos'],
  Animation: ['motion-graphics', 'explainer-videos', 'storyboards', 'animated-gifs'],
  '3D': ['3d-illustration', 'modeling-projects'],
  Illustration: ['illustrations', 'children-s-illustration', 'portraits', 'comics-and-character-design'],
  "Children's Books": ['children-s-illustration', 'book-design'],
  Murals: ['illustrations', 'signage-design'],
  'UI/UX': ['ui-ux-design', 'app-design', 'website-design', 'landing-page-design'],
  'Design Systems': ['ui-ux-design', 'icon-design'],
  Prototyping: ['ui-ux-design', 'app-design', 'industrial-design'],
  Photography: ['product-photography', 'portrait-photography', 'landscape-photography', 'image-editing-and-retouching'],
  'Art Direction': ['branding-services', 'social-media-design', 'presentation-design'],
  Retouching: ['image-editing-and-retouching'],
  'Web Design': ['website-design', 'landing-page-design'],
  Strategy: ['brand-guidelines', 'mentorship-and-career-advice'],
  Research: ['ui-ux-design', 'mentorship-and-career-advice'],
  Mobile: ['app-design'],
  '3D Art': ['3d-illustration', 'modeling-projects', 'architecture-renderings'],
  Blender: ['modeling-projects', 'creative-tool-coaching'],
  'Product Renders': ['modeling-projects', 'product-photography'],
  Architecture: ['architecture-and-interior-design', 'architecture-renderings', 'landscape-design'],
  Visualisation: ['architecture-renderings'],
  Interiors: ['architecture-and-interior-design'],
  'Graphic Design': ['logo-design', 'poster-design', 'flyer-and-brochure-design', 'social-media-design', 'album-cover-design'],
  Lettering: ['fonts-and-typography', 't-shirt-and-merchandise', 'tattoo-design'],
  Posters: ['poster-design', 'album-cover-design', 'invitation-design'],
  Fashion: ['fashion-design', 'pattern-design', 't-shirt-and-merchandise'],
  Textile: ['pattern-design', 'fashion-design'],
  Advertising: ['social-media-design', 'short-video-ads', 'copywriting'],
  Copywriting: ['copywriting', 'presentation-design'],
  Campaigns: ['social-media-design', 'short-video-ads'],
  'Product Design': ['industrial-design', 'ui-ux-design'],
  CMF: ['industrial-design'],
  Webflow: ['website-design', 'landing-page-design'],
  Storyboarding: ['storyboards', 'explainer-videos'],
  'Character Design': ['comics-and-character-design', 'game-design', 'graphics-for-streamers'],
  Portraits: ['portrait-photography', 'portraits'],
  Documentary: ['video-production-and-editing', 'portrait-photography'],
  Editorial: ['illustrations', 'book-design', 'infographic-design'],
  Risograph: ['poster-design', 'illustrations'],
  'Cinema 4D': ['modeling-projects', 'motion-graphics'],
  Wayfinding: ['signage-design', 'icon-design'],
  Styling: ['fashion-design', 'product-photography'],
}

const SKILL_TOOLS = {
  Branding: ['Illustrator', 'Photoshop', 'InDesign'], Typography: ['Glyphs', 'Illustrator'], Packaging: ['Illustrator', 'Dimension'],
  'Motion Graphics': ['After Effects', 'Cinema 4D'], Animation: ['After Effects', 'Toon Boom'], '3D': ['Blender', 'Cinema 4D'],
  Illustration: ['Procreate', 'Photoshop', 'Wacom Tablet'], 'UI/UX': ['Figma', 'Sketch'], 'Design Systems': ['Figma'], Prototyping: ['Figma', 'ProtoPie'],
  Photography: ['Lightroom', 'Photoshop', 'Capture One'], Retouching: ['Photoshop'], 'Web Design': ['Figma', 'Webflow'], Webflow: ['Webflow'],
  '3D Art': ['Blender', 'Substance Painter'], Blender: ['Blender'], Architecture: ['Revit', 'SketchUp', 'V-Ray'], Visualisation: ['3ds Max', 'Corona'],
  'Graphic Design': ['Illustrator', 'InDesign'], Lettering: ['Procreate', 'Illustrator'], Fashion: ['Procreate', 'CLO 3D'], Advertising: ['Photoshop', 'Premiere Pro'],
  'Product Design': ['Figma', 'Fusion 360'], CMF: ['KeyShot'], Storyboarding: ['Storyboard Pro'], 'Cinema 4D': ['Cinema 4D', 'Redshift'], Documentary: ['Premiere Pro', 'DaVinci Resolve'],
}

const ROLE = {
  Branding: 'Brand Designer', 'Motion Graphics': 'Motion Designer', Illustration: 'Professional Illustrator', 'UI/UX': 'Product Designer',
  Photography: 'Photographer', '3D Art': '3D Artist', Architecture: 'Architectural Visualizer', 'Graphic Design': 'Visual Designer',
  Fashion: 'Fashion Illustrator', Advertising: 'Art Director', 'Product Design': 'Industrial Designer', 'Web Design': 'Web Designer',
  Animation: 'Character Animator', Typography: 'Type Designer', Packaging: 'Packaging Designer',
}

const STUDIOS = ['Northwind Studio', 'Fable & Co.', 'Pixel Harbor', 'Studio North', 'Kite Agency', 'Brightside', 'Lumen Lab', 'Saffron Creative', 'Orbit Media', 'Paper Plane']
const SCHOOLS = ['National University of Arts', 'Institute of Visual Communication', 'School of Design & Media', 'Academy of Fine Arts', 'College of Creative Technology']
const DEGREES = ['BA Graphic Design', 'BFA Illustration', 'MA Interaction Design', 'BSc Architecture', 'BA Photography']

/** Build hire-profile view models for the given creators (pure; index-stable demo details). */
export const buildFreelancerProfiles = (users, projects, services) => users.map((u, i) => {
  const main = u.skills[0]
  const role = ROLE[main] || ROLE[u.skills[1]] || 'Creative Designer'
  const cats = [...new Set(u.skills.flatMap((s) => SKILL_CATS[s] || []))]
  const tools = [...new Set(u.skills.flatMap((s) => SKILL_TOOLS[s] || ['Photoshop']))]
  const extraTools = POPULAR_TOOLS.filter((t) => !tools.includes(t)).slice(i % 5, (i % 5) + 2 + (i % 4))
  const allTools = [...tools, ...extraTools]
  const since = 2012 + (i % 9)
  const works = projects.filter((p) => p.status !== 'draft' && (p.ownerId === u.id || (p.coOwnerIds || []).includes(u.id)))
  const work = [...works.map((p) => ({ src: p.cover, slug: p.slug, title: p.title })), ...Array.from({ length: Math.max(0, 6 - works.length) }, (_, k) => ({ src: `https://picsum.photos/seed/hirework-${u.username}-${k}/300/234`, slug: null, title: `${u.name} work sample ${k + 1}` }))].slice(0, 10)
  const country = u.location.split(', ').pop()
  return {
    userId: u.id,
    role,
    country,
    city: u.location.split(', ')[0],
    categories: cats,
    tools: allTools,
    experience: [
      [`${role} at ${STUDIOS[i % STUDIOS.length]}`, `${since} - Present`],
      [i % 2 ? `Freelance ${role}` : `Top Rated ${role} at CreativeHub`, null],
      ...(i % 3 === 0 ? [[`Junior designer at ${STUDIOS[(i + 4) % STUDIOS.length]}`, `${since - 3} - ${since}`]] : []),
    ],
    education: i % 4 === 3 ? null : [SCHOOLS[i % SCHOOLS.length], `${DEGREES[(i + u.skills.length) % DEGREES.length]}, ${since - 1}`],
    jobsCompleted: (u.availableForHire ? 30 : 4) + ((i * 37) % 190),
    work,
    recommended: (i * 53) % 97,
    joined: since,
    services: services.filter((s) => s.ownerId === u.id).map((s) => s.id),
  }
})

// Services mode: each existing service mapped to hire categories by field
const FIELD_CATS = {
  branding: ['branding-services', 'logo-design', 'packaging-design', 'identity-design'], 'web-design': ['website-design', 'landing-page-design', 'ui-ux-design'],
  'graphic-design': ['poster-design', 'flyer-and-brochure-design', 'social-media-design'], architecture: ['architecture-renderings', 'architecture-and-interior-design'],
  advertising: ['social-media-design', 'short-video-ads'], fashion: ['fashion-design'], animation: ['explainer-videos', 'motion-graphics'],
  illustration: ['illustrations', 'children-s-illustration'], 'product-design': ['industrial-design'], photography: ['product-photography', 'portrait-photography'],
  'ui-ux': ['ui-ux-design', 'app-design'], 'motion-graphics': ['motion-graphics', 'logo-animation'], typography: ['fonts-and-typography'], '3d-art': ['3d-illustration', 'modeling-projects'],
}
export const serviceCategories = (svc) => FIELD_CATS[svc.field] || []

export const SEO_LINKS = {
  creatives: ['Graphic Designers', 'Brand Designers', 'UI/UX Designers', 'Illustrators', 'Logo Designers', 'Interaction Designers', 'Art Directors', 'Photographers', 'Web Designers', 'Industrial Designers', 'Architects', 'Motion Graphic Designers', 'Fashion Artists', '3D Artists', 'Comic Artists'],
  services: ['Logo Design', 'Branding Services', 'Social Media Design', 'Website Design', 'Illustrations', 'Packaging Design', 'Landing Page Design', 'UI/UX Design', 'Architecture & Interior Design', 'Portraits', 'Comics & Character Design', 'Graphics for Streamers', 'Mentorship', 'Sound Design', 'Invitation Design'],
}
// Creative type → a category that represents it
export const CREATIVE_TYPE_CATEGORY = {
  'Graphic Designers': 'logo-design', 'Brand Designers': 'branding-services', 'UI/UX Designers': 'ui-ux-design', Illustrators: 'illustrations', 'Logo Designers': 'logo-design',
  'Interaction Designers': 'app-design', 'Art Directors': 'presentation-design', Photographers: 'product-photography', 'Web Designers': 'website-design', 'Industrial Designers': 'industrial-design',
  Architects: 'architecture-and-interior-design', 'Motion Graphic Designers': 'motion-graphics', 'Fashion Artists': 'fashion-design', '3D Artists': '3d-illustration', 'Comic Artists': 'comics-and-character-design',
}
export const catSlug = slug

// Services cards (Hire › Creative Services). Extra presentation fields derived from the demo services.
const SUMMARIES = {
  branding: 'Build a cohesive brand presence: logo concepts, colour palette, type pairing and a mini style sheet ready to use.',
  illustration: 'Original illustrations in your chosen style — sketches first, then polished colour artwork and print-ready files.',
  'ui-ux': 'User flows, wireframes and high-fidelity screens in Figma, with a clickable prototype and handoff notes.',
  photography: 'Studio-lit product shots on clean or styled backgrounds, retouched and delivered web- and print-ready.',
  'web-design': 'Responsive page design and build with your content, basic SEO setup and a short handover call.',
  'graphic-design': 'Eye-catching layouts sized for every channel, delivered with editable source files.',
  architecture: 'Photoreal renderings from your plans or models, with lighting and material options to choose from.',
  advertising: 'Campaign concepts, key visuals and copy lines tailored to your audience and channels.',
  fashion: 'Fashion illustrations and flats that bring your collection to life for lookbooks and pitches.',
  animation: 'What’s included: storyboard, animation design, sound sync and final export in all the formats you need.',
  'motion-graphics': 'Your logo brought to life with a short, punchy animation and sound — delivered in social and video formats.',
  'product-design': 'Concept sketches and form explorations with notes on materials, finish and manufacturing.',
}
const deliveryLabel = (d) => (d < 7 ? 'Less than a week' : d <= 14 ? 'Within 1-2 weeks' : d <= 21 ? 'Within 3 weeks' : 'Within 1 month')
/** Add presentation fields (summary, image strip, delivery label…) to raw services (pure). */
export const buildServiceCards = (services) => services.map((s, i) => ({
  ...s,
  summary: SUMMARIES[s.field] || 'Fixed-scope project with a kickoff call, clear milestones, source files and commercial usage rights.',
  images: [s.cover, `https://picsum.photos/seed/svc-${i}-b/278/200`, `https://picsum.photos/seed/svc-${i}-c/278/200`],
  concepts: 1 + (i % 5),
  delivery: deliveryLabel(s.deliveryDays),
  respondsQuickly: i % 3 === 0,
  payOnPlatform: i % 4 !== 3,
  order: (i * 41) % 89,
}))
