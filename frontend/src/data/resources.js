// Career resources: articles, short courses (videos), events, commissioned projects, apprenticeship.
// All copy is original demo content; images are picsum.photos placeholders.
const img = (seed, w = 700, h = 394) => `https://picsum.photos/seed/res-${seed}/${w}/${h}`

export const ARTICLES = [
  {
    slug: 'moodboard-mixtape-quiz',
    title: 'Moodboard Mixtape Quiz',
    excerpt: 'Rewind and remix your creative taste. Five quick questions reveal the moodboard style that fits how you work.',
    category: 'Inspiration',
    readMins: 3,
    quiz: true,
    image: img('quiz'),
    body: [
      'Every creative has a visual instinct — the palettes they reach for, the references they hoard, the way they sequence ideas. This quiz turns those instincts into a moodboard “mixtape”.',
      'Answer the five questions below. There are no wrong answers, only different tracks.',
    ],
  },
  {
    slug: 'agency-or-not',
    title: 'Is an Agency Right for You?',
    excerpt: 'Not sure where to start your design career? We compare agency life with in-house work to help you pick your best fit.',
    category: 'Career',
    readMins: 6,
    image: img('agency'),
    body: [
      'Agencies move fast. You might touch five brands in a month, pitch with senior creatives in your first week, and learn more about presenting work than any course could teach.',
      'The trade-off is pace. Deadlines stack, clients change their minds, and the work you are proudest of may never ship. Ask yourself whether variety energises you or drains you.',
      'Try this: look at the last three projects you loved. Were they quick experiments or slow, deep dives? Agencies reward the former; in-house teams often reward the latter.',
    ],
  },
  {
    slug: 'in-house-or-not',
    title: 'Is In-House Right for You?',
    excerpt: 'In-house teams trade variety for depth. Learn what a day looks like and whether it suits the way you like to create.',
    category: 'Career',
    readMins: 5,
    image: img('inhouse'),
    body: [
      'In-house designers live with one brand for years. You get to see your decisions grow, measure their impact, and shape a visual system from the inside.',
      'It can also mean fewer fresh briefs and more stakeholders. The best in-house creatives become translators — turning business goals into work people actually notice.',
      'If you enjoy refining, measuring and building long-term relationships with a product, in-house could be your home.',
    ],
  },
  {
    slug: 'portfolio-that-gets-hired',
    title: '7 Portfolio Moves That Get You Hired',
    excerpt: 'Hiring managers spend about a minute on a portfolio. Make every second count with these practical tweaks.',
    category: 'Portfolio',
    readMins: 7,
    image: img('portfolio'),
    body: [
      'Lead with your strongest three projects, not your newest. Show process in a single, scannable strip. Write one sentence on the problem and one on the outcome.',
      'Cut anything you would not want to be hired to do again. Your portfolio is a filter as much as a showcase.',
    ],
  },
  {
    slug: 'pricing-freelance-work',
    title: 'How to Price Your First Freelance Project',
    excerpt: 'Day rate, fixed fee or value-based? A friendly framework for quoting with confidence.',
    category: 'Freelance',
    readMins: 8,
    image: img('pricing'),
    body: [
      'Start with your floor: what you need per day to cover costs and time off. Then estimate days, add a buffer for revisions, and present a fixed fee with a clear scope.',
      'Put the scope in writing. Most pricing pain comes from projects that quietly grow.',
    ],
  },
  {
    slug: 'first-creative-job-interview',
    title: 'Acing Your First Creative Interview',
    excerpt: 'From the portfolio walkthrough to the take-home brief — what to expect and how to prepare.',
    category: 'Career',
    readMins: 6,
    image: img('interview'),
    body: [
      'Practise telling one project as a story: the brief, the constraint, the turning point, the result. Bring a question that shows you studied their work.',
      'If there is a take-home task, ask about time expectations up front and show your thinking, not just the polish.',
    ],
  },
]

// More articles for "View more articles"
ARTICLES.push(
  { slug: 'ai-in-the-creative-process', title: 'A Beginner’s Guide to AI in the Creative Process', excerpt: 'AI can help you brainstorm, edit and organise faster — freeing time for ideas, not admin. Here’s how to start responsibly.', category: 'Tools', readMins: 6, image: img('ai'), body: ['Treat AI as a junior assistant: great at first drafts, variations and tidying, never a replacement for your judgement.', 'Keep a record of what you generated and what you changed, and always check licensing for client work.'] },
  { slug: 'small-business-social', title: 'Introduction to Small Business Social Media Marketing', excerpt: 'Build trust, grow an audience and create authentic social content with a simple weekly system.', category: 'Marketing', readMins: 7, image: img('social'), body: ['Pick two platforms, three content pillars and one posting rhythm you can actually keep.', 'Batch-create on one day a week and reply to comments on the others.'] },
  { slug: 'sports-media-design', title: 'Sports Media and Marketing Design', excerpt: 'How design, storytelling and digital tools power sports marketing — and how to make content that connects with fans.', category: 'Industry', readMins: 5, image: img('sports'), body: ['Sports design lives on matchday deadlines. Build templates that flex for scores, line-ups and last-minute news.'] },
  { slug: 'personal-brand-for-creatives', title: 'Building a Personal Brand Without Feeling Fake', excerpt: 'Show your process, share what you are learning and let your work do most of the talking.', category: 'Career', readMins: 5, image: img('brand'), body: ['Consistency beats polish. One honest post a week about what you made and why will outlast any viral moment.'] },
  { slug: 'feedback-without-fear', title: 'Giving and Getting Feedback Without Fear', excerpt: 'A simple framework for critiques that make work better and keep teams kind.', category: 'Teams', readMins: 4, image: img('feedback'), body: ['Start with intent, describe what you see, then suggest. Separate the work from the person every time.'] },
  { slug: 'remote-creative-teams', title: 'Thriving on a Remote Creative Team', excerpt: 'Async rituals, shared boards and clear handoffs that keep distributed teams creative.', category: 'Teams', readMins: 6, image: img('remote'), body: ['Write things down, record quick walkthroughs instead of meetings, and protect focus hours together.'] },
)

export const COURSES = [
  { slug: 'moodboards-for-production', title: 'Using Collaborative Moodboards at a Production Company', parts: 1, minutes: 2, host: 'Kenji Arata', image: img('course1'), chapters: ['Why shared boards beat slide decks', 'Setting up a board for a shoot', 'Turning references into a shot list'] },
  { slug: 'apprenticeship-to-career', title: 'Turning an Apprenticeship Into Your Next Career Move', parts: 1, minutes: 2, host: 'Amara Okafor', image: img('course2'), chapters: ['Building relationships while you learn', 'Documenting your wins', 'Asking for the next opportunity'] },
  { slug: 'day-as-apprentice', title: 'A Day as a Creative Apprentice at a Motion Studio', parts: 1, minutes: 2, host: 'Sam Carter', image: img('course3'), chapters: ['Morning stand-up', 'Shadowing an animator', 'Presenting your first frames'] },
  { slug: 'type-basics', title: 'Typography Basics for Brand Designers', parts: 4, minutes: 38, host: 'Nadia Haddad', image: img('course4'), chapters: ['Anatomy of a typeface', 'Pairing fonts', 'Hierarchy and rhythm', 'Building a type scale'] },
  { slug: 'case-study-writing', title: 'Writing Case Studies People Actually Read', parts: 3, minutes: 24, host: 'Oliver Grant', image: img('course5'), chapters: ['Find the story', 'Structure in five beats', 'Editing ruthlessly'] },
  { slug: 'freelance-foundations', title: 'Freelance Foundations: Clients, Contracts, Cash Flow', parts: 5, minutes: 52, host: 'Diego Álvarez', image: img('course6'), chapters: ['Finding clients', 'Proposals that win', 'Contracts 101', 'Invoicing', 'Planning for quiet months'] },
]

// Live stream replays ("Live Events"). tool = the app featured in the stream.
export const LIVE_EVENTS = [
  { id: 'lv1', title: 'AI Assistants to the Rescue | Design News Full Stream', date: '2026-12-10', duration: '48:56', views: 1840, tool: 'AI', host: 'CreativeHub Live', image: img('live1') },
  { id: 'lv2', title: 'Illustrator’s New Brush Engine | Office Hours Ep. 309', date: '2026-12-09', duration: '57:00', views: 2376, tool: 'Vector', host: 'CreativeHub Live', image: img('live2') },
  { id: 'lv3', title: 'Character Redesigns & Brand Refreshes | Design News', date: '2026-12-03', duration: '58:16', views: 1512, tool: 'Suite', host: 'CreativeHub Live', image: img('live3') },
  { id: 'lv4', title: 'Pitch Deck Essentials | Office Hours Ep. 308', date: '2026-12-02', duration: '1:02:41', views: 3104, tool: 'Layout', host: 'CreativeHub Live', image: img('live4') },
  { id: 'lv5', title: 'Lettering Live: Brush Scripts from Scratch', date: '2026-11-26', duration: '45:12', views: 987, tool: 'Paint', host: 'Diego Álvarez', image: img('live5') },
  { id: 'lv6', title: '3D Product Renders in an Afternoon', date: '2026-11-19', duration: '1:10:05', views: 2210, tool: '3D', host: 'Tomasz Wolski', image: img('live6') },
]

export const EVENTS = [
  { id: 'ev1', title: 'Portfolio Review Night (Virtual)', date: '2027-01-14T16:00:00Z', mode: 'Virtual', host: 'CreativeHub Community' },
  { id: 'ev2', title: 'Motion Design Meetup — Bengaluru', date: '2027-01-22T13:30:00Z', mode: 'In person', host: 'Local creative guild' },
  { id: 'ev3', title: 'Freelance Pricing Q&A', date: '2027-02-03T17:00:00Z', mode: 'Virtual', host: 'CreativeHub Pro' },
]

// Commissioned projects (briefs). status: open → can apply; filled → archive ("Past").
export const COMMISSION_CATEGORIES = [
  ['all', 'All'],
  ['graphicDesign', 'Graphic Design'],
  ['drawingIllustration', 'Drawing & Illustration'],
  ['photographyEditing', 'Photography & Editing'],
  ['videoEditing', 'Video & Editing'],
]
export const CATEGORY_BADGE = {
  graphicDesign: 'Graphic Design',
  drawingIllustration: 'Drawing & Illustration',
  photographyEditing: 'Photography & Editing',
  videoEditing: 'Video Production & Editing',
}

const brief = (overview, theme, audience, deliverables) => ({ overview, theme, audience, deliverables })
const C = (id, category, title, budget, timeframe, team, status, b) => ({ id, category, title, budget, timeframe, team, status, ...b })

export const COMMISSIONS = [
  C('510201', 'graphicDesign', 'Festival Wristband & Lanyard Set', 900, 'Within the next few weeks', 'CreativeHub Studio', 'open',
    brief('We’re commissioning a designer to create a matching wristband and lanyard pattern for a weekend creative festival. Your personal style should lead — bold, graphic and instantly recognisable from across a crowded room.', 'Make, share, repeat — the joy of creating together in public.', 'Students and early-career creatives attending in person.', ['Wristband artwork (2 colourways)', 'Repeating lanyard pattern', 'Source files', 'Short process note'])),
  C('510202', 'drawingIllustration', 'Illustrated Map for a Creative Campus Tour', 1200, 'In a month', 'Student Team', 'open',
    brief('Draw a playful, hand-illustrated map guiding new students through studios, labs and hidden corners of a creative campus.', 'Discovery and first days — curious, welcoming and a little bit magical.', 'Incoming students and visiting families.', ['Full-colour map (print + web)', '6 spot illustrations', 'Layered source files'])),
  C('510203', 'videoEditing', 'Launch Teaser — 15-Second Product Reel', 1500, 'In a month', 'Stock Creative', 'open',
    brief('We’re commissioning a motion designer or editor to cut a punchy 15-second teaser for a new creative tool, built from screen captures and a few hero shots.', 'The moment an idea clicks — fast, bright and satisfying.', 'Creators scrolling short-form video feeds.', ['15s vertical reel', '6s bumper cutdown', 'Captions file', 'Project files'])),
  C('482110', 'videoEditing', 'Motion Commission — Two Looping Social Animations', 750, 'In a month', 'Creative Apprentice', 'filled',
    brief('We commissioned motion designers to create two original, seamless loops celebrating experimentation and the next generation of creatives.', 'Bold, bright, optimistic and playful.', 'Students, emerging creatives and design-forward audiences.', ['2 looping MP4s (~5s each)', 'Vertical or square format', 'Source files', 'Mini concept PDF per loop'])),
  C('482105', 'graphicDesign', 'Notebook Cover Design', 1000, 'In a month', 'Creative Apprentice', 'filled',
    brief('We commissioned an artist to design the front and back of a notebook — expressive, illustrated and full of personality.', 'Daily creativity, personal reflection and seasonal inspiration.', 'Young creatives and productivity-focused audiences.', ['Front and back cover artwork', 'Print-ready files'])),
  C('482101', 'graphicDesign', 'Sticker + Sticker Sheet Design', 500, 'In a month', 'Creative Apprentice', 'filled',
    brief('We commissioned an artist to design a set of stickers and a sticker sheet that tell a small visual story.', 'Expressive, characterful and collectible.', 'Students and fans of illustrated merch.', ['8 sticker designs', 'Die-cut sticker sheet', 'Print-ready files'])),
  C('482097', 'graphicDesign', 'Keyring Charm Design', 750, 'In a month', 'Creative Apprentice', 'filled',
    brief('We commissioned a keyring charm to pair with a carabiner, handed out at community events and used by apprentices.', 'Small object, big personality.', 'Event attendees and creative apprentices.', ['Charm artwork front/back', 'Colour specs', 'Vector source'])),
  C('482090', 'graphicDesign', 'Tote Bag Design: “City Lines”', 1000, 'Over a month', 'Creative Apprentice', 'filled',
    brief('We looked for a designer or illustrator to create a tote bag inspired by the hidden beauty of city infrastructure.', 'Bridges, bus routes and the patterns of everyday streets.', 'Design-minded city dwellers.', ['Tote artwork (1–2 colours)', 'Mockup', 'Print-ready files'])),
  C('482086', 'graphicDesign', 'Editor App Splash Screen', 2000, 'Within the next few weeks', 'Creative Apprentice', 'filled',
    brief('We launched a monthly splash-screen spotlight and invited community members to design the first one.', 'What creating feels like at 2 a.m. — focus, flow and a little chaos.', 'Everyday users of creative apps.', ['Splash artwork at 3 sizes', 'Layered source', 'Credit line'])),
  C('482080', 'drawingIllustration', 'Illustrated Holiday Asset Pack', 500, 'Now', 'Student Team', 'filled',
    brief('We asked for a small festive illustration set and a matching greeting card for a campus leaders programme.', 'Warm, inclusive and celebratory.', 'Student leaders and their communities.', ['6 spot illustrations', 'Greeting card front/back'])),
  C('482074', 'videoEditing', 'Type-to-Edit Social Video Series', 1750, 'In a month', 'Stock Creative', 'filled',
    brief('We looked for motion designers and content creators to make a collection of short paid-social videos showcasing a new AI-assisted editing feature.', 'Fast, clear and a bit cheeky.', 'Creators on short-form video platforms.', ['3 × 15s vertical videos', 'Captions file', 'Project files'])),
  C('482070', 'graphicDesign', 'Community Events — Moodboard Campaign', 1000, 'In a month', 'Community Events', 'filled',
    brief('Using collaborative moodboards to set the creative direction for an events campaign aimed at artists and designers.', 'Gathering, sharing and building together.', 'Local creative communities.', ['Campaign moodboard', '3 key visuals', 'Social crops'])),
  C('482066', 'graphicDesign', 'Student Party — Motion + Poster Design', 1250, 'Within the next few weeks', 'Student Ambassadors', 'filled',
    brief('A creative showcase for a student reception spotlighting multiple artists’ work under one shared theme.', 'Maximise your creative potential.', 'Students attending a creative conference.', ['Poster (print + digital)', '10s motion loop', 'Source files'])),
  C('482061', 'graphicDesign', 'Custom Bandana Design', 1000, 'Within the next few weeks', 'Creative Apprentice', 'filled',
    brief('We looked for an artist with strong graphic and illustration skills to design a custom bandana for a student party.', 'Repeat pattern with a hidden detail to discover.', 'Conference students.', ['Bandana artwork', 'Colour specs'])),
  C('482058', 'graphicDesign', 'Custom Enamel Pin Design', 1000, 'Within the next few weeks', 'Creative Apprentice', 'filled',
    brief('We looked for an artist to design a custom enamel pin for a student party.', 'Tiny, bold and wearable.', 'Conference students.', ['Pin artwork', 'Metal/enamel colour specs'])),
  C('482050', 'photographyEditing', 'Portrait Series: Makers in Their Studios', 1500, 'Over a month', 'CreativeHub Studio', 'filled',
    brief('We commissioned a photographer to capture twelve makers in their workspaces — natural light, documentary feel.', 'The quiet focus of making.', 'Readers of our creator stories.', ['12 edited portraits', 'Contact sheets', 'Model releases'])),
  C('482044', 'photographyEditing', 'Retouching Challenge: Product Flat Lays', 800, 'Within the next few weeks', 'Stock Creative', 'filled',
    brief('We asked retouchers to transform raw product flat lays into a cohesive, catalogue-ready set.', 'Clean, colourful and consistent.', 'Shoppers browsing online.', ['20 retouched images', 'Before/after strip'])),
  C('482039', 'drawingIllustration', 'Children’s Story Spot Illustrations', 900, 'In a month', 'Student Team', 'filled',
    brief('We commissioned spot illustrations for a short illustrated story read aloud at community workshops.', 'Bravery, friendship and small adventures.', 'Children aged 5–8 and their families.', ['8 spot illustrations', 'Cover illustration'])),
  C('482031', 'videoEditing', 'Event Recap Edit — 60 Seconds', 1200, 'Now', 'Community Events', 'filled',
    brief('We asked editors to cut a 60-second recap from raw event footage, with music and captions.', 'Energy, faces and moments of discovery.', 'Community members who missed the event.', ['60s horizontal edit', '30s vertical cutdown', 'Captions file'])),
  C('482027', 'drawingIllustration', 'Zine Cover & Spread Illustrations', 850, 'Over a month', 'Student Team', 'filled',
    brief('We commissioned an illustrator to create the cover and two inside spreads for a student-run creative zine.', 'Late-night studio sessions and the people who make them fun.', 'Art and design students across campus.', ['Cover illustration', '2 full-spread illustrations', 'Print-ready files'])),
  C('482022', 'photographyEditing', 'Campus Life Photo Essay', 1100, 'Within the next few weeks', 'Community Events', 'filled',
    brief('We asked a photographer to document a week of campus creative life — studios, critiques and in-between moments.', 'Honest, candid and full of energy.', 'Prospective students and their families.', ['15 edited images', 'Captions for each image', 'Model releases'])),
]

// Optional hero image for /resources/apprenticeship. Leave empty to use the original CreativeHub
// illustration, or put an image you have the rights to in /public (e.g. public/images/apprenticeship-hero.png)
// and set its path here: '/images/apprenticeship-hero.png'.
export const APPRENTICESHIP_HERO_IMAGE = ''

// Creative Apprenticeship page content (fictional employers & mentors — demo data)
export const EMPLOYERS = [
  { name: 'NORTHWIND', style: 'box' },
  { name: 'Fable & Co.', sub: 'storytelling studio', style: 'stack' },
  { name: 'Kite.', style: 'heavy' },
  { name: 'atelier rhea', style: 'script' },
  { name: 'It’s Made Here', style: 'condensed' },
  { name: 'GRNLN', style: 'outline' },
  { name: 'MANGO MEDIA', style: 'bubble' },
  { name: 'Saffron', style: 'serif' },
  { name: 'STUDIO NORTH', style: 'block' },
  { name: 'hyre', style: 'dots' },
  { name: 'Pixel Harbor', style: 'heavy' },
  { name: 'LUMEN', style: 'box' },
  { name: 'Brightside', style: 'serif' },
  { name: 'ORBIT LAB', style: 'outline' },
  { name: 'paper plane', style: 'script' },
]

export const MENTORS = [
  ['Lena Novak', 'Riso Collective', 'Founder & Editor'],
  ['Kenji Arata', 'Freelance', 'Type Designer & Animator'],
  ['Priya Raman', 'Freelance', 'Illustrator'],
  ['Sofía Márquez', 'Northwind Studio', 'Graphic Designer'],
  ['Marco Bellini', 'Studio North', 'Founder & Creative Director'],
  ['Amara Okafor', 'Okafor Studio', 'Multidisciplinary Artist'],
  ['Oliver Grant', 'Fable & Co.', 'Executive Creative Director'],
  ['Hana Kim', 'Freelance', 'Fashion Illustrator'],
  ['Noah Fischer', 'Kite Fintech', 'Head of Product Design'],
  ['Aisha Bello', 'Freelance', 'Documentary Photographer'],
  ['Diego Álvarez', 'Álvarez Posters', 'Letterer & Designer'],
  ['Zoe Chen', 'Pixel Harbor', 'Senior Web Designer'],
].map(([name, company, role], i) => ({ name, company, role, avatar: `https://i.pravatar.cc/320?img=${[45, 12, 32, 44, 52, 47, 59, 21, 68, 43, 51, 23][i]}` }))

export const OPEN_POSITIONS = [
  { id: 'op1', title: 'Design Apprentice (6 months)', employer: 'Northwind Studio', location: 'Remote · US / CA / UK', pay: 'US$ 24/hr' },
  { id: 'op2', title: 'Motion Apprentice', employer: 'Studio North', location: 'Hybrid · London', pay: '£ 18/hr' },
  { id: 'op3', title: 'Photo & Video Freelancer', employer: 'Fable & Co.', location: 'Remote · US', pay: 'US$ 2,000 project' },
]

export const APPRENTICESHIP = {
  faq: [
    ['How are career opportunities structured?', 'Apprentices and freelancers work with partner employers — independent agencies, production studios, small businesses and nonprofits. Once you meet the eligibility steps above, open opportunities appear on this page and you can apply directly. Employers review candidates and choose their own apprentices. Placements typically run 3–6 months; freelance projects usually last a few weeks. Pay, hours and contract terms are set by each employer.'],
    ['What kind of work does an apprentice or freelancer do?', 'Real client work: brand and campaign assets, social content, editorial illustration, photo and video production — with a mentor reviewing your progress along the way.'],
    ['Are career opportunities paid?', 'Yes. Every opportunity listed is paid. In this demo, rates are shown on each open position.'],
    ['Who is eligible?', 'Emerging creatives with three or more projects on their profile, payouts connected, and a completed commissioned project. Availability is limited to the US, Canada and the UK in this demo.'],
    ['How do I become a mentor or host?', 'Use “Become a Mentor” or “Host an apprentice or freelancer” on this page — your request is saved in this browser and shown back to you.'],
  ],
}
