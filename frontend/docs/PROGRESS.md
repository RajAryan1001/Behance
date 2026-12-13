# Progress

_Last updated: 12 Dec 2026_

| Phase | Status |
|---|---|
| 1. Inspect repository & reference site | ✅ Repository was empty; behance.net inspected (home, project overlay, jobs, hire, 404) |
| 2. Documentation & feature inventory | ✅ `docs/*` |
| 3. Vite + React 18 + Tailwind 3 + Redux Toolkit 2 + React Router 6 | ✅ |
| 4. Design system & shared components | ✅ |
| 5. Homepage & Discover | ✅ |
| 6. Project detail & creator profiles | ✅ |
| 7. Search & filters | ✅ |
| 8. Redux-powered interactions | ✅ |
| 9. Remaining modules (auth, upload, moodboards, messages, notifications, hiring, services, dashboard, settings) | ✅ |
| 10. Testing | ✅ see below |

## Test results (automated, headless Chromium)
- **Routes:** 34 route/state combinations load with the expected page heading and **0 console errors or warnings** (logged out and logged in).
- **Flows (21/21 pass):** gated action → login redirect → return, appreciate toggle, comment, save to new moodboard, follow, project overlay + next + Esc, URL filters & search empty state, upload (file + sample image, reorder, preview) & publish, edit & rename, published project appears first in *Most Recent*, save draft, message + simulated reply, mark all notifications read, theme toggle, persistence after reload, job apply, hire inquiry, delete moodboard, logout, mobile drawer.
- **Responsive:** 18 key pages checked at 375px wide — no horizontal overflow.
- `npm run build` succeeds (≈140 kB JS gzipped).

## Explore redesign (12 Dec, evening)
Rebuilt the Explore page against the user's Behance screenshots and live measurements: header, hero, Filter/search pill with Projects · People · More, sort icon menu (sort + grid/masonry view), photo category strip with edge arrows, card meta (Multiple Owners dropdown, PRO badges, Best-of ribbon), "Boost your best work" promo tile, logged-out sign-in wall after 23 projects, dark multi-column footer. New pages behind every new link: `/pro`, `/jobs/new`, `/info/*`, cookie-preferences modal, footer language switch. Retested: 46 routes with 0 console errors, 21 + 8 interaction flows pass, no mobile overflow.

## Jobs redesign (12 Dec, night)
Matched behance.net/joblist (measured at 1280px): All Jobs / Freelance PRO / Full-Time pills + New Job, divider, fixed-height double pane (526px scrolling list in a light-blue rounded card with white rows, 32px logos, 15px/700 titles, purple Freelance / teal Full-Time badges, US$ budgets, View buttons), search that expands in the list header, 420px right-side filter panel (type, workplace, field, “x of y options selected”, Apply / Reset), sort menu, sign-up pane when signed out / job detail when signed in, and the slim fixed bottom footer. 24 seed jobs; Post a Job takes a US$ range for freelance or a salary for full-time. Retested: 9 Jobs-specific flows + all earlier suites pass with 0 console errors.

## Resources (12 Dec, night)
Matched behance.net/resources Overview (measured at 1280px: 61px sub-nav with pill tabs; 1089px column; 505/505 hero with 80px gutter; 60px/800 headings, 20px grey copy; red line icons; Articles & Latest Videos rows of 350×197 cards; apprenticeship promo; slim fixed footer + big footer). Header Resources dropdown now lists Overview / Career Guides / Commissioned Projects / Creative Apprenticeship. Built the three sub-pages plus article and course pages so every link works, backed by a new `resources` slice. Original SVG illustrations replace the reference's commissioned art; Source Sans 3 stands in for Adobe Clean. 8 new flows pass; all earlier suites still pass.

## Career Guides (12 Dec, night)
Rebuilt /resources/guides from behance.net/resources/guides (measured at 1280px): 32px page margins; centered hero (16px red eyebrow, 60px/800 title, 20px/500 grey subtitle); "Community Videos" and "Live Events" carousels (44px titles, 32px round prev/next that disable at the ends, 3 × 371×209 cards with 44px gaps; live cards have duration/views badges, a tool badge and date); 6-article grid with "View more articles"; 20px-radius gradient "student community" banner (80px title, Tap to join! — persisted); Pro upsell strip with rainbow rule above the footer on all Resources pages. New /resources/live/:id replay page. Footer wordmark reduced to fit its column.

## Commissioned Projects (12 Dec, night)
Rebuilt /resources/commissions from behance.net (measured at 1280px): hero with red eyebrow, 60px title, grey copy, three numbered steps (32px pink circles, 24px/700), 600px original illustration with credit; centered category pills (URL `?category=`); "New Commissioned Projects" (empty-state message when a category has none) and "Past Commissioned Projects" grids of 387px brief cards (bordered category badge, green Filled, title, US$ budget, blue-clock timeframe, 3-line overview, team mark + verified, full-width View Job). View Job opens a 600px detail modal at /resources/commissions/:id with OVERVIEW + Read More, BUDGET/TIMEFRAME, Report, and Apply for open briefs. 18 original briefs (2 open, 16 filled).

## Known limitations
- Demo auth only; passwords are never stored. Social state is shared by all demo accounts in the same browser.
- LocalStorage (~5 MB) limits how many uploaded images persist; a toast appears if storage is full.
- Explore no longer shows the Featured / Recommended creators / Categories carousels (removed to match the reference); featured work is under Discover → Featured, creators under Find Creatives.
- Course videos are simulated (a 20-second progress preview over the chapter list); no video files are included.
- Demo images come from picsum.photos / pravatar.cc and need an internet connection; offline, colourful gradient placeholders are shown.
- Language selector stores the preference only (no translations).
- No automated unit-test suite is included in the repo (tests were run with an external Playwright script).

## Creative Apprenticeship (matched to behance.net/resources/apprenticeship)
Measured at 1280px: 560px hero copy column (red display line, 64px/800 H1, 20px grey copy, outline "Get Started" pill that scrolls to How It Works) beside a 560px original "launch portal" illustration (top-aligned, bleeding under the sub-nav); 20px-radius #F9F9F9 "Participating Employers" panel with 2×5 logos and View All; centred 64px "How It Works"; three numbered steps (50px #FEF5F5 circles, dashed pink rail, 20px-radius cards with 40/32px padding); 6 × 160px mentor portraits with Become a Mentor / View All; host block with 560px rounded photo; 926px FAQ accordion; 80px "Kickstart" gradient banner linking to Commissioned Projects.
- Employers, mentors and positions are fictional (`EMPLOYERS`, `MENTORS`, `OPEN_POSITIONS` in data/resources.js); employer logos are CSS/text wordmarks, not real company logos.
- Steps track real demo state: published project count, a demo payout toggle (no real account), and a commission application. When all three are done, open positions unlock; one application at a time, withdrawable, persisted.
- "Become a Mentor" and "Host an apprentice or freelancer" open validated forms; submissions persist and replace the button with a confirmation.
- Tests: resflow "apprenticeship" flow rewritten (progress, unlock, apply, disabled second apply, FAQ, mentor validation + submit, host submit, View All mentors 6→12, reload persistence). All suites pass; no overflow at 375px.
- Hero art can be swapped for a licensed image via `APPRENTICESHIP_HERO_IMAGE` in src/data/resources.js (file goes in public/images/).

## Hire › Browse Freelancers (matched to behance.net/hire/browse)
Measured at 1280px: 69px hiring sub-nav (Dashboard · Find Creatives · Hiring on CreativeHub | New Job, 36px pills, active #F5F8FF/blue); 280px sticky filter column with a full-width New Job button and an 8px-radius bordered scroll box (Availability pills, Categories radios with POPULAR list and View All Categories groups, collapsible Location and Tools); "Available Freelancers" title, 38px search pill and outlined Sort select; 44px image category chips with arrow; freelancer cards (8px radius, 70px avatar, PRO badge, copy-link, Send Inquiry / Save, Experience, Education, tool chips with +N, 150×117 Work strip with arrows, jobs-completed badge + Read Reviews); Load More; #F5F8FF footer with three link columns and two 20px-radius CTA cards; slim fixed footer.
- Data in `src/data/hireBrowse.js`: category taxonomy, popular tools and freelancer profiles derived from the 24 demo creators (fictional experience/education); work strips use their projects.
- All filters live in the URL so results are shareable; Services mode lists the existing services filtered by the same controls.
- Send Inquiry opens the existing hire modal (also starts a message thread); Save persists via `hiring.savedCreatives`. Both require the demo sign-in.
- Header Hire menu now matches the reference (Browse Freelancers / Browse Services / Post Job / Freelance Hiring). `/freelancers` remains as the older creators directory.
- Tests: new hireflow.py (10 flows) passes; all earlier suites still pass.

### Hire › Creative Services (/hire/services)
Measured on behance.net/hire/services: two-column grid of 433px cards (6px radius, 5px inset) with a strip of three 139×100 images, 18px/600 title, blue "From US$" price, two-line summary, delivery time and concepts/revisions rows with blue icons, creator row (40px avatar, name, PRO, jobs-completed count, location, green "Responds quickly"). Sidebar in this mode: Availability, Creator Info (Pay on CreativeHub, Responds Quickly), Price (min/max), Category. Sort: Recommended, Lowest Price, Most Reviewed, Newest. Hire pages now end with the big dark footer plus the slim fixed footer, like the reference. 9 more demo services added (24 total).

### Post Job › Choose your job type (/hire/jobs)
Measured on behance.net/hire/jobs: #F5F8FF→white gradient, "Return to Dashboard" round back button, 44px/700 heading and 20px subline, two 460×250 cards (6px radius, #E0EAFF border) with 56px blue icons, 20px/600 titles with blue chevrons. Every Post Job / New Job link now opens this chooser; each card opens the (sign-in gated) job form with the type preselected, and the form links back via "Change job type". Slim footer only, like the reference.

### Freelance Hiring landing (/hire)
Measured on behance.net/hire: 70px/600 wide hero title, 800×56 "I'm looking for" pill (#EBF1FF label, round arrow button), terms line, 4×2 grid of 265×160 category tiles with dark gradient overlays and "Browse All Categories"; "Why hire" list with blue icons beside an orbit of creator avatars; "Our Freelancers" tabs + carousel of 340×294 cards (3-image strip, 60px avatar with PRO, country • Responds quickly, Featured / Jobs Completed pills, "Hire {name}"); "How it works" with three selectable 2px-blue-border step cards driving original mock screens; testimonial carousel (410px, 20px radius); 1200px "Sourcing for your company?" card; dark "Hire confidently" band with three translucent stat cards; dark variant of the hiring-links footer; big footer + slim footer.
- The matcher maps keywords (e.g. "illustrator", "logo", "wedding invitation") to a category and opens Browse Freelancers; anything else becomes a search.
- Testimonials are fictional and labelled as demo clients; stats are real counts from the demo data (no invented platform numbers); mock screens are original UI built from demo data.

### Sign in (/login, /register, /forgot-password)
Rebuilt the auth screens in the reference's sign-in layout with CreativeHub branding: full-bleed demo photo, "Ch CreativeHub" mark on the left, white panel (≈40% wide, right of centre). Sign in is two steps like the reference: email → "Enter your password" (email shown with Change, Reset your password link). Then Or + pill buttons Continue with Google / Facebook / Apple — all clearly demo (they sign into the demo account and say so) — plus Continue with demo account and "More sign-in options" (Create a CreativeHub account). The amber demo notice stays on every step: no real credentials are requested or stored. Register and reset use the same panel and heading style. Tests: authflow.py (3 flows).

### Navbar consistency
The header is now identical on every page (logo · Explore · Jobs · Resources ▾ | Hire ▾ … Start Free Trial / Sign In, or the signed-in icons): the header search box was removed everywhere, as in the reference. Search stays available from Explore's own search bar, the /search page and the mobile menu. navbar.py checks 20 routes signed out and signed in for the same height, items and no search input.

### CreativeHub Pro (/pro, /start-pro)
Rebuilt to match behance.net/pro (measured at 1280px): 646px dark gradient hero (70px/600 title, 22px subline, Start Free Trial + Compare Plans); "Why upgrade to Pro?" with three 384px cards (blue/green/purple tints, 70px icon tiles, Learn More scrolls to the section); three themed sections (icon tile, coloured eyebrow, 60px title, Start Free Trial) with 1090px feature rows — each with an original HTML mock-up (boost notifications, traffic sources donut + search terms, schedule calendar, pricing chart, exclusive jobs, 0% fee invoice, light/dark profile, profile sections, custom button, portfolio site); gradient stat bands; perks with fictional partner wordmarks and an expandable list of demo offers; Success Stories carousel (demo creators); Free vs Pro plan cards with the Pro card in a 2px blue border.
- Kept honest: no real partner logos, no invented marketing statistics (stat bands show the 7-day trial and 0% fees), price labelled as a demo price, and every trial button just toggles Pro in this browser (sign-in required, cancellable). The header stays the standard navbar.
- Tests: proflow.py.
- Pro page second pass against behance.net/pro (1280px): Why section 112px padding on a #F5F8FF→transparent gradient with whole-card links ("Expand Your Reach / Grow Your Earnings / Stand Out from the Crowd"), exact green #028901 and purple #B125C0 tints, themed sections 120/112px padding, 30px eyebrows, Success Stories subline with blog link and 330px quote cards with bold highlights, 22px plan titles, and the Pro upsell strip before the footer.
- Pro page third pass: feature mock-ups redrawn on a fixed 545×319 canvas (scaled with ResizeObserver) to match the reference compositions — boost activity list + promoted artwork, traffic-sources donut + top search terms, schedule calendar + set time, "Based on similar services" + price range histogram, recommended freelance job cards, freelance project fee breakdown (generic payment-processing fee, no third-party logos), light/dark profile, customize sections, customize button, portfolio site — each on its own gradient. Plan lists now mirror the reference feature list (Sell assets, availability, password-protected projects, search by image…), with the demo price styled like the reference.
- Pro page header: transparent with white logo/links/divider (Sign In becomes a white pill) while the hero is under it; turns into the normal white header as soon as the page scrolls (>10px) or the mobile menu opens. Only /pro and /start-pro use this; every other page keeps the white header.
- Pro Success Stories cards now match the reference: 410×410 cards, 20px radius, #E0EAFF border, 40px padding, 18px/26px wide-font quotes with bold phrases and multi-paragraph support, 40px avatar + 15px/600 name at the bottom; one small note under the row says the quotes are illustrative.

## Redux Toolkit architecture pass
- New non-persisted `catalog` slice holds all read-only reference content; every page now reads entities through selectors (no component imports `data/` datasets any more — only static taxonomies).
- Hire profiles / service cards became memoised selectors over live state (`features/hiring/hireSelectors.js`); `data/hireBrowse.js` now exports pure builders.
- Persistence moved to `createListenerMiddleware` (debounced, quota toast, reset-safe); `makeStore()` factory + exported `rootReducer` for tests.
- All components use `useAppDispatch` / `useAppSelector` (`.withTypes()`).
- ESLint 9 flat config (react, react-hooks, react-refresh) — 0 errors, 0 warnings; shared constants moved out of component files (auth styles, tool badges, ProUpsell component).
- Vitest unit tests: 19 tests across store, persistence and slices. All browser e2e suites still pass.

## Bidding, art auctions and the 30% platform fee
- **Art Auctions** (`/auctions`, `/auctions/:id`, `/auctions/new`; Hire menu › Art Auctions): live countdowns, Live / Ending soon / Ended / My bids / My auctions filters, bid form with minimum-bid rules, quick-bid chips and bid history, a demo rival who outbids you once (with notification), listing your own piece with a live fee preview, cancel while there are no bids, and a settled view showing winner, 30% fee and seller payout.
- **Job bidding**: “Send Proposal” on freelance jobs now places a bid (price, days, pitch) with a fee preview; edit/withdraw; posting a freelance job brings in three demo bids; the client accepts one in Dashboard › Bids & Auctions (others declined, bidding closes).
- **Platform fee**: 30% of every sold auction / accepted bid goes to CreativeHub, 0% for Pro sellers/freelancers; Dashboard shows the platform earnings ledger.
- Tests: 11 new unit tests (fees, auction rules, auctions slice, rival thunk, job bidding, ledger) — 30 total; new bidflow.py e2e (5 flows). Lint clean.
