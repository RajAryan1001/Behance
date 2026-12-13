# CreativeHub API

Backend for the CreativeHub frontend (`../frontend`). It replaces the Redux mock data and
localStorage with a real server: email/password accounts, projects, appreciations, comments,
follows, moodboards, messaging, notifications, the job board with applications and bidding,
creative services, art auctions with the platform fee, CreativeHub Pro, and the Resources section.

**Stack:** Node.js 22.9+ · Express 5 · MongoDB + Mongoose 8 · JWT (access + rotating refresh token) ·
bcrypt · Zod validation · Socket.IO (realtime) · Multer (image uploads) · Nodemailer (reset codes) ·
Helmet, CORS, rate limiting · Winston + Morgan logging.

Social sign-in (Google / Facebook) is intentionally not included.

## Quick start (Windows)

```bash
cd backend  && npm install
cd ../frontend && npm install
```
Then double-click **`C:\Behance\start-dev.bat`** (or run `npm run dev` in `backend` and in `frontend`).

* API: http://localhost:5000 · Website: http://localhost:5173
* **No MongoDB needed:** if nothing answers on `MONGODB_URI` (default `mongodb://127.0.0.1:27017/creativehub`),
  the API starts a local MongoDB automatically (downloaded once, 1–2 min; data kept in `backend/.mongo-data`).
  Set `MONGODB_URI` in `backend/.env` to use your own MongoDB / Atlas instead.
* **Demo data loads automatically** the first time (empty database). `npm run seed` resets it.
* `npm test` — unit + HTTP tests (no database needed).

Demo accounts (password `Password@123`, or `SEED_PASSWORD`):

| Account | Email |
| --- | --- |
| Demo user (the frontend's "me") | `alex@creativehub.demo` |
| Admin (can feature projects, sees platform earnings) | `admin@creativehub.demo` |
| Any seeded creator | `<username>@creativehub.demo`, e.g. `mira-solberg@creativehub.demo` |

**Password-reset OTP on localhost:** outside production no email is sent. `POST /api/auth/forgot-password`
returns the code as `devOtp` in the response (and prints it in the server terminal), so the frontend
can show or auto-fill it. In production (`NODE_ENV=production`) the code is only emailed via SMTP.

## Project structure

```
src/
  server.js            HTTP server, Socket.IO, DB connection, auction settlement sweep, graceful shutdown
  app.js               Express app: security headers, CORS, parsers, /uploads, /api, errors
  routes.js            Mounts every module under /api
  config/              env (Zod-validated), mongoose (global toJSON plugin), db, logger
  middlewares/         auth (requireAuth / optionalAuth / requireRole), validate, upload, rateLimit, error
  realtime/socket.js   Socket.IO rooms per user + per auction
  utils/               ApiError, response helpers, jwt, mailer, marketplace rules (fees + auctions)
  modules/<feature>/   *.model.js (schema) · *.service.js (business logic) · *.routes.js (HTTP + validation)
    auth  users  projects  moodboards  messages  notifications  jobs  services
    auctions  resources  search  marketplace  meta  uploads
  seed/                seed.js + data/ (copies of frontend/src/data)
tests/                 node:test suites
```

Request flow: **route → validate (Zod) → auth middleware → service → Mongoose model**.
Services throw `ApiError`; the error middleware turns every error into
`{ success: false, message, errors? }`. Successful responses are `{ success: true, data, meta? }`
(`meta` = `{ page, limit, total, pages }` on paginated lists).

Every document is serialised with `id` (string) instead of `_id`, and field names follow the
frontend (`ownerId`, `coOwnerIds`, `projectId`, `participantId`, `at`, …) so the Redux slices map
onto the API with little change.

## Authentication

* `POST /api/auth/register` / `login` return `{ user, accessToken }` and set the refresh token in an
  httpOnly cookie `ch_rt` (path `/api/auth`). Send requests with
  `Authorization: Bearer <accessToken>`; the frontend's fetch/axios client must use
  `credentials: 'include'` / `withCredentials: true` for the cookie.
* Access tokens last 15 min. On a 401, call `POST /api/auth/refresh` to get a new pair.
  Refresh tokens rotate on every use; replaying an old one revokes that whole login session (theft detection).
* Changing or resetting the password signs out every other device.
* Native clients can send header `X-Client: mobile` to receive `refreshToken` in the body and send it back in the body.

## API reference

`🔒` = requires a token · `👤` = optional token (adds viewer flags such as `appreciatedByMe`, `savedByMe`, `isFollowing`).

### Auth `/api/auth`
| Method | Path | Body / notes |
| --- | --- | --- |
| POST | `/register` | `{ name, email, password }` (8+ chars) |
| POST | `/login` | `{ email, password }` |
| POST | `/refresh` | cookie (or `{ refreshToken }`) |
| POST | `/logout` | revokes the current refresh token |
| POST | `/logout-all` 🔒 | every device |
| GET | `/me` 🔒 | current user incl. email, settings, bookmarks |
| POST | `/forgot-password` | `{ email }` → 6-digit code, valid 10 min, 5 tries. Dev: returned as `devOtp`; prod: emailed. Always 200 |
| POST | `/verify-reset-otp` | `{ email, otp }` |
| POST | `/reset-password` | `{ email, otp, password }` |
| POST | `/change-password` 🔒 | `{ currentPassword, newPassword }` |

### Users `/api/users`
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/` | creators: `?q=&skill=&location=&available=&sort=popular\|recent\|name&page=&limit=` |
| GET | `/freelancers` | Hire › Browse: `?q=&field=&skill=&country=&city=&minRate=&maxRate=&sort=recommended\|followers\|rate-low\|rate-high\|recent` — includes `work` strip, `services`, `jobsCompleted` |
| GET | `/me` 🔒 · PATCH `/me` 🔒 | profile fields: name, username, avatar, cover, location, bio, website, skills, availableForHire, hourlyRate |
| POST | `/me/onboarding` 🔒 | same fields, marks onboarding done |
| GET/PATCH | `/me/settings` 🔒 | theme, notification toggles, cookies… |
| GET | `/me/saved-creatives` 🔒 · POST `/me/saved-creatives/:userId` 🔒 (toggle) | hire shortlist |
| DELETE | `/me` 🔒 | `{ password }` — deletes (anonymises) the account |
| GET | `/:username` 👤 | profile + `isFollowing`, `followsYou`, `projectsCount` |
| GET | `/follow-graph` | all follow edges `[[followerId, followeeId]]` (used by the SPA for counts/lists) |
| POST / DELETE | `/:id/follow` 🔒 | follow / unfollow |
| GET | `/:id/followers`, `/:id/following` 👤 | paginated |

### Projects `/api/projects`
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/` 👤 | Discover: `?tab=for-you\|best\|featured\|appreciated\|viewed\|recent&sort=recommended\|appreciated\|viewed\|recent\|discussed&field=&tool=&tag=&location=&q=` (For You boosts people you follow) |
| GET | `/feed/following` 🔒 | newest from people you follow |
| GET | `/user/:userId` 👤 | a creator's work (owner also gets drafts/private; `?status=draft`) |
| GET | `/user/:userId/appreciated` 👤 | projects they appreciated |
| GET | `/slug/:slug` 👤 | project + owners + `moreByOwner` |
| POST | `/slug/:slug/view` 👤 | counts one view per viewer per day |
| POST | `/` 🔒 | create (`status: draft\|published`, images `[{url, caption}]` from `/api/uploads/images`) |
| PATCH / DELETE | `/:id` 🔒 | owner only |
| PATCH | `/:id/flags` 🔒 admin | `{ featured, bestOf }` |
| POST / DELETE | `/:id/appreciate` 🔒 | like / unlike |
| GET / POST | `/:id/comments` | list 👤 / add 🔒 `{ text }` |
| DELETE | `/comments/:commentId` 🔒 | author or project owner |

### Moodboards `/api/moodboards`
`GET /mine` 🔒 · `GET /community` · `GET /user/:userId` 👤 · `GET /containing/:projectId` 🔒 ·
`GET /:id` 👤 (private boards: owner only) · `POST /` 🔒 `{ name, description, isPrivate, projectId? }` ·
`PATCH /:id` 🔒 · `DELETE /:id` 🔒 · `POST /:id/projects` 🔒 `{ projectId }` (toggle) · `DELETE /:id/projects/:projectId` 🔒

### Messages `/api/conversations` 🔒
`GET /` (inbox with `participant`, `lastMessage`, `unread`) · `GET /unread-count` ·
`POST /` `{ participantId, text? }` (start or reopen) · `GET /:id/messages?before=<ISO>&limit=` ·
`POST /:id/messages` `{ text }` · `PATCH /:id/read` · `DELETE /:id` (hide from my inbox)

### Notifications `/api/notifications` 🔒
`GET /?unread=true&page=` (meta includes `unreadCount`) · `GET /unread-count` · `PATCH /read-all` ·
`PATCH /:id/read` `{ read? }` (omit to toggle) · `DELETE /:id` · `DELETE /`

Types: appreciate, follow, comment, featured, message, job, application, application_status, bid,
bid_accepted, bid_declined, outbid, auction_won, auction_sold, auction_unsold, service_request,
service_request_status, inquiry, published, custom. Users can mute follow/appreciate/comment/message in settings.

### Jobs `/api/jobs`
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/` 👤 | `?type=freelance\|full-time&q=&sort=best\|recent\|budget&workplace=Remote,Hybrid&field=branding,ui-ux` — "best" ranks jobs in fields you publish in first |
| GET | `/:id` 👤 | job + `similar`, `savedByMe`, `myApplication`, `myBid`, `isMine` |
| POST | `/` 🔒 | post a job (Freelance needs `budgetMin/Max`, Full-Time needs `salary`) |
| PATCH / DELETE | `/:id` 🔒 | poster only (`status: open\|closed`) |
| POST | `/:id/save` 🔒 | toggle bookmark |
| POST / DELETE | `/:id/apply` 🔒 | `{ name, email, portfolio, rate, note }` / withdraw |
| GET | `/:id/applications` 🔒 | poster only |
| PATCH | `/applications/:appId` 🔒 | poster sets `Viewed\|Shortlisted\|Rejected\|Hired` |
| GET | `/:id/bids` 🔒 | poster sees all (lowest first); others only their own |
| POST / DELETE | `/:id/bids` 🔒 | `{ amount, days, note }` (re-bidding replaces) / withdraw |
| POST | `/:id/bids/:bidId/accept` 🔒 | poster: hires that bid, declines the rest, freezes the fee split |
| POST | `/:id/bids/:bidId/decline` 🔒 | poster |
| GET | `/mine/posted`, `/mine/saved`, `/mine/applications`, `/mine/bids` 🔒 | dashboard |

### Services & hiring `/api/services`, `/api/hire`
`GET /services?q=&field=&min=&max=&maxDays=&owner=&sort=recommended\|price-low\|price-high\|rating\|delivery\|recent` ·
`GET /services/:id` · `POST/PATCH/DELETE /services/:id` 🔒 (owner) ·
`POST /services/:id/request` 🔒 `{ message, budget?, timeline? }` (also opens a conversation) ·
`GET /services/requests/sent|received` 🔒 · `PATCH /services/requests/:reqId` 🔒 `{ status }`
(seller: Accepted/Declined/Completed, buyer: Cancelled) ·
`POST /hire/inquiries` 🔒 `{ creatorId, projectType, budget, timeline, message }` · `GET /hire/inquiries/sent|received` 🔒

### Auctions `/api/auctions`
`GET /?status=live\|ended\|all&seller=&sort=ending\|newest\|popular` · `GET /:id` ·
`POST /` 🔒 `{ title, image, description, startingBid, increment, durationHours (1–168), projectId? }` ·
`POST /:id/bids` 🔒 `{ amount }` · `POST /:id/cancel` 🔒 (seller, no bids yet) ·
`GET /mine/selling`, `/mine/bidding` 🔒

Same rules as the frontend (`utils/marketplace.js`): next bid ≥ top bid + increment (or the starting
bid), whole dollars, sellers can't bid, the leader can't outbid themselves. Concurrent bids are safe
(optimistic concurrency + retry). Outbid bidders and sellers are notified. Each response includes
derived `status`, `currentPrice`, `minNextBid`, `bidsCount`.
When time runs out, a background sweep settles the lot once: winner + fee split are frozen in `settlement`.

### Marketplace & Pro `/api/marketplace` 🔒
`GET /dashboard` (headline numbers) · `GET /sales` (my sold auctions + won jobs with fee, payout, totals) ·
`GET /fee-preview?amount=` · `POST /pro/trial` (30-day Pro: 0% fee) · `DELETE /pro` ·
`GET /platform-earnings` (admin)

Fee: 30% of every sale (`PLATFORM_FEE_RATE`), paid by the seller/freelancer; Pro members pay 0%.

### Resources `/api/resources`
Public: `GET /` (overview) · `/articles?category=` · `/articles/:slug` · `/courses` · `/courses/:slug` ·
`/live` · `/live/:key` · `/events` · `/commissions?category=&status=open\|filled` · `/commissions/:key` · `/apprenticeship`

Signed in 🔒: `GET /me` (bookmarks, quiz, courses, events, applications, eligibility) ·
`POST /articles/:slug/save` · `POST /courses/:slug/complete` · `POST /events/:key/register` (toggles) ·
`PUT /quiz` `{ result }` · `POST /community/toggle` · `POST /payouts/toggle` ·
`PUT|DELETE /mentor` · `PUT|DELETE /host` ·
`POST|DELETE /commissions/:key/apply` `{ portfolio, pitch, agree: true }` ·
`GET /apprenticeship/eligibility` · `POST|DELETE /apprenticeship/apply` `{ positionId }`
(only after 3 published projects + payouts connected + a commission application)

### Search, uploads, meta
`GET /api/search?q=&type=all\|projects\|people\|categories\|jobs\|services` 👤 · `GET /api/search/suggest?q=` ·
`POST /api/uploads/images` 🔒 multipart field `images` (≤12 files, JPG/PNG/WEBP/GIF, ≤10 MB each) → `[{ url }]` ·
`GET /api/meta` (fields, tools, sort options, auction durations, fee rates) · `GET /api/health`

## Realtime (Socket.IO)

```js
import { io } from 'socket.io-client'
const socket = io('http://localhost:5000', { auth: { token: accessToken } })
socket.on('notification:new', (n) => …)          // also drives unread badges
socket.on('message:new', ({ conversationId, message }) => …)
socket.on('conversation:read', ({ conversationId, by }) => …)
socket.emit('typing', { conversationId, toUserId, typing: true }); socket.on('typing', …)
socket.emit('auction:watch', auctionId); socket.on('auction:bid', ({ amount, minNextBid, bidsCount }) => …)
```

## Production notes

* Set `NODE_ENV=production`, real `JWT_*_SECRET`s (the server refuses placeholders), `CLIENT_URL`,
  `SERVER_URL`, SMTP settings (needed for reset codes — `devOtp` is never returned in production), and serve over HTTPS (the refresh cookie is `Secure; SameSite=None` in production).
* Uploads are stored on local disk. On hosts with ephemeral disks (Render, Railway, Heroku), swap the
  Multer storage in `src/middlewares/upload.js` for S3 / Cloudinary / ImageKit.
* Run a single instance, or move the auction sweep to a dedicated worker and add the Socket.IO Redis
  adapter before scaling horizontally.
