// Demo creators. Avatars from pravatar.cc (demo portraits), covers from picsum.photos.
const raw = [
  ['mira-solberg', 'Mira Solberg', 'Oslo, Norway', 'Brand designer building calm, typographic identities for Nordic food and hospitality brands.', ['Branding', 'Typography', 'Packaging'], 47, true],
  ['kenji-arata', 'Kenji Arata', 'Tokyo, Japan', 'Motion designer and art director. I make type move and logos breathe.', ['Motion Graphics', 'Animation', '3D'], 12, true],
  ['amara-okafor', 'Amara Okafor', 'Lagos, Nigeria', 'Illustrator drawing bright, joyful worlds for books, brands and walls.', ['Illustration', 'Children\'s Books', 'Murals'], 45, true],
  ['lucas-fontaine', 'Lucas Fontaine', 'Lyon, France', 'Product designer focused on fintech dashboards and design systems.', ['UI/UX', 'Design Systems', 'Prototyping'], 13, false],
  ['sofia-marquez', 'Sofía Márquez', 'Mexico City, Mexico', 'Photographer chasing light in architecture, still life and slow travel.', ['Photography', 'Art Direction', 'Retouching'], 44, true],
  ['studio-north', 'Studio North', 'Copenhagen, Denmark', 'Independent design studio for brand strategy, identity and digital.', ['Branding', 'Web Design', 'Strategy'], 15, true],
  ['priya-raman', 'Priya Raman', 'Bengaluru, India', 'UX lead designing inclusive mobile products for the next billion users.', ['UI/UX', 'Research', 'Mobile'], 32, false],
  ['tomasz-wolski', 'Tomasz Wolski', 'Kraków, Poland', '3D artist creating stylised product renders and dreamy environments.', ['3D Art', 'Blender', 'Product Renders'], 33, true],
  ['elena-voss', 'Elena Voss', 'Berlin, Germany', 'Architect and visualiser. Concrete, timber, and quiet spaces.', ['Architecture', 'Visualisation', 'Interiors'], 26, false],
  ['diego-alvarez', 'Diego Álvarez', 'Buenos Aires, Argentina', 'Poster designer and letterer. Loud colour, bold grids.', ['Graphic Design', 'Lettering', 'Posters'], 51, true],
  ['hana-kim', 'Hana Kim', 'Seoul, South Korea', 'Fashion illustrator and textile designer for independent labels.', ['Fashion', 'Textile', 'Illustration'], 21, false],
  ['oliver-grant', 'Oliver Grant', 'London, UK', 'Creative director for campaigns that people actually remember.', ['Advertising', 'Copywriting', 'Campaigns'], 59, true],
  ['nadia-haddad', 'Nadia Haddad', 'Beirut, Lebanon', 'Arabic & Latin type designer and identity specialist.', ['Typography', 'Branding', 'Graphic Design'], 9, true],
  ['finn-larsen', 'Finn Larsen', 'Stockholm, Sweden', 'Industrial designer crafting objects for everyday rituals.', ['Product Design', 'CMF', 'Prototyping'], 60, false],
  ['zoe-chen', 'Zoe Chen', 'Vancouver, Canada', 'Web designer & Webflow developer for ambitious startups.', ['Web Design', 'UI/UX', 'Webflow'], 23, true],
  ['marco-bellini', 'Marco Bellini', 'Milan, Italy', 'Character animator and storyboard artist for shorts and ads.', ['Animation', 'Storyboarding', 'Character Design'], 52, false],
  ['aisha-bello', 'Aisha Bello', 'Nairobi, Kenya', 'Documentary and portrait photographer telling community stories.', ['Photography', 'Portraits', 'Documentary'], 43, true],
  ['ravi-mehta', 'Ravi Mehta', 'Mumbai, India', 'Packaging and brand designer for FMCG and D2C brands.', ['Packaging', 'Branding', 'Graphic Design'], 57, false],
  ['lena-novak', 'Lena Novak', 'Ljubljana, Slovenia', 'Editorial illustrator for magazines and newspapers.', ['Illustration', 'Editorial', 'Risograph'], 41, true],
  ['sam-carter', 'Sam Carter', 'Austin, USA', 'Motion & 3D for tech launches. Loops, sims, and product films.', ['Motion Graphics', '3D Art', 'Cinema 4D'], 53, false],
  ['yuki-tanaka', 'Yuki Tanaka', 'Osaka, Japan', 'Minimal graphic designer — books, exhibitions and signage.', ['Graphic Design', 'Editorial', 'Wayfinding'], 29, true],
  ['isabel-costa', 'Isabel Costa', 'Lisbon, Portugal', 'Fashion photographer and stylist working with sustainable labels.', ['Fashion', 'Photography', 'Styling'], 16, false],
  ['noah-fischer', 'Noah Fischer', 'Zürich, Switzerland', 'Swiss-style product designer for B2B SaaS.', ['UI/UX', 'Product Design', 'Web Design'], 68, true],
  ['layla-hassan', 'Layla Hassan', 'Dubai, UAE', 'Ad art director blending culture and commerce across the Gulf.', ['Advertising', 'Art Direction', 'Branding'], 38, false],
]

export const USERS = raw.map(([username, name, location, bio, skills, img, available], i) => ({
  id: `u${i + 1}`,
  username,
  name,
  location,
  bio,
  skills,
  avatar: `https://i.pravatar.cc/240?img=${img}`,
  cover: `https://picsum.photos/seed/cover-${username}/1600/420`,
  website: `${username.replace(/-/g, '')}.design`,
  availableForHire: available,
  pro: i % 3 === 0,
  hourlyRate: 35 + ((i * 17) % 90),
  memberSince: 2014 + (i % 10),
  followers: [], // populated by usersSlice from FOLLOW_GRAPH
  following: [],
  stats: { views: 12000 + i * 3911, appreciations: 900 + i * 377 },
}))

// Initial follow graph: [follower, followee]
export const FOLLOW_GRAPH = (() => {
  const edges = []
  USERS.forEach((u, i) => {
    for (let k = 1; k <= 4; k++) {
      const target = USERS[(i * 3 + k * 5) % USERS.length]
      if (target.id !== u.id) edges.push([u.id, target.id])
    }
  })
  return edges
})()
