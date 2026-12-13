# Reference Analysis — behance.net

Inspected on 12 Dec 2026 with a real browser (1440×900 viewport), logged out. Pages behind sign-in (messages, notifications, upload editor, dashboard, settings) were **not** accessed; their CreativeHub equivalents are original demo screens based on public knowledge of the product.

## Pages inspected
| Page | URL | Notes |
|---|---|---|
| Home / Explore | `/` | Hero ("The World's Best Creators Are On Behance") with floating project thumbnails, two CTAs (Hire a Freelancer / Try Behance Pro). Below: sticky browse bar + category strip + 4-column project grid. Logged-out users get a "Log in or sign up to view more projects" wall after ~24 projects. |
| Category galleries | `/galleries/<field>` | Linked from the category strip: For You, Following, Best of Behance, Graphic Design, Photography, Illustration, 3D Art, UI/UX, Motion, Architecture, Product Design, Fashion, Advertising, Fine Arts, Crafts, Game Design, Sound, plus Adobe-tool galleries. |
| Project | `/gallery/<id>/<slug>` | Opens as a **modal overlay** over the grid (dark backdrop), owner avatar + title + "Follow" top-left, close (×) top-right, Previous/Next arrows on the sides, vertical action rail on the right: Follow, Hire, Tools, Save, Share, Appreciate (blue). |
| Jobs | `/joblist` | Split view: list on the left with tabs *All Jobs / Freelance / Full-Time*, search + filter icons, job rows with logo, title, company, location, type badge and budget, "View" button. Right side shows details (sign-in wall when logged out). "+ New Job" button. |
| Hire | `/hire` | Sub-nav (Dashboard, Find Creatives, Hiring on Behance, New Job). Hero "Hire The World's Best Freelancers on Behance", AI "I'm looking for…" input, grid of service categories with photo backgrounds (Graphic Design, Logo Design, Branding Services, Website Design…). |
| 404 | any unknown | "Oops! We can't find that page." with a list of field links and a row of project cards — reproduced in CreativeHub. |

## Global layout
- **Header** (64px, white, bottom border): wordmark logo, nav *Explore · Jobs · Resources ▾ · Hire ▾*, right side *Start Free Trial* (blue pill) and *Sign In* (light-blue pill). Logged-in header adds Share Work, messages, notifications and avatar menu.
- **Browse bar** (sticky under header): `Filter` pill · large rounded search input with an inline *Projects / People / Assets / Images* type switch · sort dropdown (*Recommended*).
- **Category strip**: horizontally scrolling 48px-tall rounded tiles with photo backgrounds and white labels, arrow buttons on the edges.
- **Footer**: slim sticky bar on explore pages (More Behance ▾, language, TOU, Privacy, Community, Help…); large multi-column footer on marketing pages.

## Project cards
- Cover ratio ≈ **808 × 632** (1.28:1), 4px radius, 4 columns at 1440px with ~24px gutters.
- Hover: dark gradient from the bottom with the title, **Save** pill top-right.
- Under the image: title (14px semibold), owner avatar + name (or "Multiple Owners ▾"), PRO badge, appreciations (thumb) and views (eye) on the right.

## Visual language
- Font: Acumin Pro (fallback Helvetica Neue / Arial). Body background `#F9F9F9`/white, text `#191919`.
- Brand blue **`#0057FF`**, light-blue pill background `#F5F8FF`; buttons are fully rounded (border-radius 100px), 32–36px tall, 14px / 600.
- Hero headline ~80px, tight leading, middle line in brand blue.

## Decisions for CreativeHub
- Original name, wordmark and copy; no Behance/Adobe logos or assets.
- Inter / Inter Tight instead of Acumin Pro (licensed font).
- Demo imagery from picsum.photos (Unsplash-licensed) and pravatar.cc portraits, with gradient fallbacks when offline.
- "Assets / Images" search types and Adobe tool galleries were left out (Adobe-specific); "Resources" replaced by **Moodboards** in the main nav.
