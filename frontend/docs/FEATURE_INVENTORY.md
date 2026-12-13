# Feature Inventory

Status legend: ✅ implemented & tested · 🟡 implemented with demo limitation · ⬜ not implemented

## A. Homepage
| Feature | Status | Notes |
|---|---|---|
| Header, logo, navigation, dropdowns | ✅ | Explore ▾, Jobs, Hire ▾, Moodboards; mobile drawer |
| Header search with suggestions & recent searches | ✅ | Projects, people and fields; Enter → /search |
| Hero with floating featured projects | ✅ | Logged-in users see a welcome banner instead |
| Sticky browse bar (filter, search, layout toggle, sort) | ✅ | |
| Category strip | ✅ | |
| Featured projects carousel | ✅ | |
| Recommended creators carousel | ✅ | Follow / Hire inline |
| Creative categories grid | ✅ | |
| Trending grid with infinite "load more" | ✅ | Grid ↔ masonry toggle |
| Footer | ✅ | |

## B. Discover
For You, Best of, Featured, Most Appreciated, Most Viewed, Most Recent tabs ✅ · field / tool / location filters ✅ · sort ✅ · URL-synced filters ✅

## C. Creative Fields
Index page ✅ · 13 field pages (Graphic Design, UI/UX, Illustration, Photography, Branding, Animation, Motion Graphics, 3D Art, Architecture, Product Design, Fashion, Advertising, Web Design) ✅ · banner, stats, top creators, filtered grid ✅

## D. Search
Project / people / category search ✅ · suggestions ✅ · filters (field, tool, location, available-for-hire) ✅ · sorting ✅ · empty states ✅ · recent searches ✅

## E. Project Detail
Overlay from grids + standalone page ✅ · prev/next & keyboard (←, →, Esc) ✅ · gallery with captions ✅ · description, info panel, tools, tags ✅ · appreciate ✅ · save to moodboard ✅ · share (copy link + social intents) ✅ · comments (post/delete own) ✅ · more by owner / related ✅ · owner edit/delete ✅ · view counter ✅

## F. Creator Profile
Cover, avatar, name, bio, location, website, skills ✅ · Follow / Message / Hire ✅ · stats & clickable followers/following lists ✅ · tabs: Work, Moodboards, Services, Appreciations*, Drafts*, About ✅ (*own profile only)

## G. Authentication (demo)
Login ✅ · one-click demo account ✅ · Registration with validation ✅ · Forgot password (simulated) ✅ · 2-step profile setup ✅ · protected routes with `?next=` redirect ✅ · clear demo notices ✅ · 🟡 passwords are validated for length only and never stored

## H. Project Upload / Edit
Drag & drop + file picker ✅ · type/size validation ✅ · object-URL previews, then compressed data URLs for persistence ✅ · sample image button ✅ · captions ✅ · reorder (drag or ↑/↓) ✅ · cover selection ✅ · title, description, field, tags, tools, visibility ✅ · preview ✅ · save draft / publish / unpublish ✅ · edit existing ✅ · 🟡 LocalStorage (~5 MB) limits how many uploaded images persist — a toast warns when full

## I. Moodboards
Create ✅ · rename/edit ✅ · delete (confirm) ✅ · add/remove projects ✅ · public/private ✅ · detail page (masonry) ✅ · community boards ✅ · share ✅

## J. Social
Follow/unfollow ✅ · appreciate/unappreciate ✅ · comments ✅ · save ✅ · share ✅ · Following feed ✅

## K. Messages & Notifications
Inbox with search ✅ · conversation view ✅ · send message ✅ · simulated typing + reply (async thunk) ✅ · new conversation picker ✅ · delete conversation ✅ · unread badges ✅ · notifications list, all/unread tabs, mark read/unread, mark all, remove, clear ✅

## L. Hiring & Services
Freelancer discovery with field/rate/availability/sort ✅ · freelancer profile (= creator profile + Services tab) ✅ · services listing with filters ✅ · service detail + request ✅ · job list split view with type/field/workplace filters ✅ · job detail ✅ · apply form ✅ · save job ✅ · withdraw ✅ · hire inquiry form ✅

## M. Dashboard
Overview stats ✅ · My projects table ✅ · Published / Drafts ✅ · Moodboards ✅ · Following ✅ · Notifications shortcut ✅ · Jobs & hiring (applications, saved jobs, inquiries, service requests) ✅ · Profile management via Settings ✅

## Settings
Profile (avatar & cover upload, bio, skills, rate, availability) ✅ · notification toggles ✅ · theme (light/dark) ✅ · language selector 🟡 (no translations) · sign out ✅ · reset all demo data ✅

## Not implemented
⬜ Behance Pro / payments · ⬜ Assets & Images marketplaces · ⬜ Livestreams · ⬜ real email, OAuth or any network backend (by design)
