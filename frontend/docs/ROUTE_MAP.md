# Route Map

| Route | Page | Auth | Notes |
|---|---|---|---|
| `/` | Home | – | Hero (logged out) / welcome banner (logged in) |
| `/discover` | Discover | – | `?tab=for-you|best|featured|appreciated|viewed|recent`, `?field=&tool=&location=&sort=&q=` |
| `/for-you` | For You feed | – | Tabs For You / Following |
| `/following` | Following feed | – (prompts sign-in) | |
| `/best-of-behance` | Best of CreativeHub | – | Path kept as specified |
| `/fields` | All creative fields | – | |
| `/fields/:category` | Field page | – | 13 categories, see `src/data/fields.js` |
| `/search` | Search | – | `?q=&type=projects|people|categories` |
| `/project/:slug` | Project | – | Rendered as overlay when opened from a grid (`location.state.background`) |
| `/project/:slug/edit` | Edit project | ✔ | Owner only |
| `/profile/:username` | Creator profile | – | Own profile shows Drafts & Appreciations |
| `/freelancers` | Freelancer discovery | – | |
| `/jobs` | Job board (double pane) | – | `?type=freelance|full-time&q=&sort=best|recent|budget&workplace=&field=`; signed-out right pane = sign-up box |
| `/jobs/:id` | Job board with that job open on the right | – | Mobile shows the detail full-width with a back link |
| `/jobs/new` | Post a job | ✔ | Adds to `hiring.postedJobs` |
| `/resources` | Resources Overview | – | Sub-nav: Overview · Career Guides · Commissioned Projects · Creative Apprenticeship |
| `/resources/guides` | Career Guides | – | Hero, Community Videos + Live Events carousels, Articles (View more), student-community banner |
| `/resources/live/:id` | Live-event replay (simulated player) | – | |
| `/resources/commissions` | Commissioned projects | – (apply needs sign-in) | `?category=graphicDesign|drawingIllustration|photographyEditing|videoEditing` |
| `/resources/commissions/:id` | Same page with the brief's detail modal open | – | Esc / × / backdrop returns to the list |
| `/hire/browse` | Hire › Browse Freelancers (`?mode=services` for services; filters `category`, `q`, `sort`, `country`, `city`, `tools`) | – (inquiry/save need sign-in) | Hire menu: Browse Freelancers · Browse Services · Post Job · Freelance Hiring |
| `/hire/services` | Hire › Creative Services (filters `category`, `q`, `sort`, `pay`, `quick`, `min`, `max`) | – | Old `?mode=services` links still work |
| `/hire/jobs` | Post Job › Choose your job type (Full-Time or Contract / Freelance) | – (form needs sign-in) | Cards open `/jobs/new?type=full-time|freelance` with the type preselected |
| `/hire` | Freelance Hiring landing (hero matcher, category tiles, why hire, featured freelancers, how it works, stories, sourcing, stats) | – (Hire buttons need sign-in) | `/info/hiring` redirects here |
| `/resources/apprenticeship` | Creative Apprenticeship: hero, employers, 3-step eligibility, open positions, mentors, host, FAQ | – (progress/apply need sign-in) | Open positions unlock after 3 published projects + demo payouts + a commission application |
| `/resources/articles/:slug` | Article (moodboard quiz on one) | – | |
| `/resources/courses/:slug` | Course with simulated player + chapters | – | |
| `/pro` | CreativeHub Pro (demo trial) | – (trial needs sign-in) | Hides promo tile, adds PRO badge |
| `/info/:slug` | About, App, Blog, Careers, Help, Contact, Popular searches, Terms, Privacy, Community, Privacy choices | – | Footer destinations |
| `/services` | Services list | – | |
| `/services/:id` | Service detail | – | |
| `/moodboards` | My + community moodboards | ✔ | |
| `/moodboards/:id` | Moodboard detail | – | Private boards visible to owner only |
| `/messages`, `/messages/:id` | Inbox / conversation | ✔ | |
| `/notifications` | Notification center | ✔ | |
| `/upload` | Create project | ✔ | |
| `/dashboard` | Dashboard | ✔ | `?tab=published|drafts|moodboards|following|notifications|hiring` |
| `/settings` | Settings | ✔ | |
| `/login`, `/register`, `/forgot-password` | Auth (demo) | – | `?next=` return path |
| `/onboarding` | Profile setup | ✔ | After registration |
| `*` | 404 | – | |

Protected routes use `src/routes/RequireAuth.jsx`; actions on public pages (appreciate, follow, save, hire, apply, message) use `useAuthGate()` which redirects to `/login?next=…`.

> Deploying the production build needs an SPA fallback (serve `index.html` for unknown paths). `npm run dev` and `npm run preview` already do this.
