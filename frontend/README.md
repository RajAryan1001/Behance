# CreativeHub

A creative portfolio platform inspired by Behance — built with **React 18, Vite, Redux Toolkit, React Router 6, Tailwind CSS and Axios**. Data comes from the CreativeHub API in `../backend` (Express + MongoDB).

## Run it
Start the API first (once: `npm install && npm run seed` in `../backend`), then:
```bash
cd backend && npm run dev     # API on http://localhost:5000
cd frontend
npm install
copy .env.example .env        # optional — VITE_API_URL defaults to http://localhost:5000/api
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build
npm test           # unit tests (Vitest): API-backed store (mocked HTTP), rules, persistence
npm run lint       # ESLint (react + react-hooks rules)
```
Requires Node 18+.

## Try it
1. Click **Sign In → Continue with demo account** (alex@creativehub.demo / Password@123), or register a new account.
   **Forgot password** shows the 6-digit reset code in a toast while the API runs on localhost.
2. Browse **Explore**, open a project (it opens as an overlay; use ← → and Esc), appreciate, comment, save it to a moodboard.
3. **Share Work** → drag in images → set cover/field/tags → **Publish**. Edit or delete it from the project page or Dashboard.
4. Follow creators, then check **Following**. Message or hire them — sign in as that creator in another browser to reply (messages and notifications arrive live).
5. Toggle dark mode from the header. Theme and layout preferences stay in the browser; everything else is stored by the API.

## Structure
```
src/
  api/          axios client (token refresh, id mapping, uploads) + apiThunk helper
  app/          store, bootstrap (loads data from the API), realtime (Socket.IO), listeners
                (API error toasts, preference persistence)
  features/     Redux slices: auth, projects, users, search, moodboards, social, messages,
                notifications, hiring (+ hireSelectors), resources, catalog, ui — with *.test.js
  components/   common, layout, project, user, modals
  pages/        one file per route (auth/ for sign-in flows)
  layouts/      MainLayout, AuthLayout
  routes/       RequireAuth
  data/         static taxonomies (fields, tools, categories) + original demo datasets
                (the backend seeds MongoDB from copies of these)
  hooks/ utils/ styles/
docs/           reference analysis, features, routes, design system, Redux, progress
```

See `docs/` for details. Branding, copy and imagery are original/demo — not affiliated with Behance or Adobe.

## How the frontend talks to the API
* `src/api/client.js` — one axios instance (`VITE_API_URL`). The access token is kept in memory;
  the refresh token is an httpOnly cookie, so a 401 triggers one shared `/auth/refresh` and a retry.
  On load, `app/bootstrap.js` restores the session from that cookie and loads the data into Redux.
* Pages still read the store through the same selectors. The slices' actions (`toggleAppreciate`,
  `createProject`, `placeJobBid`…) are now async thunks that call the API; toggles are optimistic
  and roll back if the request fails. Any failed request shows the server's message as a toast.
* The signed-in user's id is mapped to `'me'` in API responses, so `ownerId === ME_ID` checks work unchanged.
* Picked images (data URLs) are uploaded to `/api/uploads/images` before a project, avatar, cover or
  auction is saved.
