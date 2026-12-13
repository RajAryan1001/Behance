# Redux architecture

CreativeHub is a frontend-only app, so the Redux store plays the role of the backend: every page
reads its data **from the store through selectors** and changes it **by dispatching actions**.
Components never import entity data (`data/*.js` datasets) directly.

## Store setup (`src/app`)
| File | Responsibility |
| --- | --- |
| `store.js` | `rootReducer` (combineReducers) and `makeStore(preloadedState)`; the app's singleton `store` |
| `hooks.js` | `useAppDispatch`, `useAppSelector`, `useAppStore` (`.withTypes()` — the only hooks components use) |
| `listeners.js` | `createListenerMiddleware` side effects — debounced persistence to localStorage |
| `persist.js` | `loadState` / `writeState` / `flushState` / `clearState`, storage version, whitelist of persisted slices |

**Persistence flow.** `loadState()` feeds `preloadedState` (only whitelisted slices, transient UI
state reset, stale versions ignored). A listener fires after any action that changed a persisted
slice, debounces 250 ms (`cancelActiveListeners` + `delay`) and writes. `pagehide` flushes the latest
state if the tab closes inside that window. `clearState()` (Settings → reset) disables writes for the
rest of the page so a pending save can't restore wiped data. A full quota triggers one toast.

## Slices (`src/features`)
| Slice | Persisted | State | Notable actions / selectors |
| --- | --- | --- | --- |
| `auth` | ✓ | `user`, `accounts[]`, `onboardingDone` | `register`, `login`, `loginAsDemo`, `logout`, `updateProfile`, `completeOnboarding` · `selectCurrentUser`, `selectIsAuthed` (demo only — no passwords are stored) |
| `projects` | ✓ | `items[]`, `viewed{}` | `createProject`, `updateProject`, `deleteProject`, `registerView` · `selectAllProjects`, `selectPublishedProjects`, `selectProjectBySlug` |
| `users` | ✓ | `follows[[a,b]]` | `toggleFollow` · `selectAllUsers` (seed + signed-in user), `selectFollowCounts`, `selectIsFollowing` |
| `social` | ✓ | `appreciated{}`, `comments[]` | `toggleAppreciate`, `addComment` · `selectCommentsByProject`, `selectAppreciationCount` |
| `moodboards` | ✓ | `boards[]` | create/rename/delete, save/remove project · `selectMyMoodboards`, `selectIsSaved` |
| `messages` | ✓ | `conversations[]` | `sendMessage`, `simulateReply` (createAsyncThunk) · `selectUnreadMessages` |
| `notifications` | ✓ | `items[]` | `addNotification`, `markAllRead` · `selectUnreadCount` |
| `hiring` | ✓ | `applications`, `savedJobs`, `postedJobs`, `inquiries`, `serviceRequests`, `savedCreatives`, `jobBids` | `applyToJob`, `postJob`, `placeJobBid`, `withdrawJobBid`, `acceptJobBid`, `declineJobBid`, `receiveDemoBids` (thunk), `toggleSaveJob`, `toggleSaveCreative`, `sendInquiry`, `requestService` · `selectAllJobs`, `selectJobById`, `selectBidsForJob`, `selectMyBidForJob`, `selectMyJobBids`, `selectJobSales` |
| `resources` | ✓ | saved articles, quiz, courses, events, commission & apprenticeship applications, payouts, mentor/host requests | `toggleSaveArticle`, `applyCommission`, `applyApprenticeship`, `togglePayouts`, `submitMentor`, `submitHost`… |
| `auctions` | ✓ | `items[]` (seed + created; each with `bids[]`, `endsAt`, `sellerId`) | `createAuction`, `placeBid` (rules re-checked in the reducer), `cancelAuction`, `simulateRivalBid` (thunk) · `selectAuctions`, `selectAuctionById`, `selectAuctionSales(state, now)` |
| `search` | – | query + filters | `setQuery`, `setFilter`, `resetFilters` · `selectSearchResults` (memoised) |
| `catalog` | – | read-only reference content: seeded jobs, services, articles, courses, live events, commissions, apprenticeship (employers, mentors, positions, FAQ) | `selectServices`, `selectServiceById(state, id)`, `selectServicesByOwner(state, ownerId)`, `selectArticleBySlug`, `selectCourseBySlug`, `selectLiveEventById`, `selectCommissionById`, `selectApprenticeship` |
| `ui` | ✓ (theme, settings, layout) | theme, modal, toasts, grid layout, settings, mobile nav | `openModal`, `closeModal`, `pushToast`, `toggleTheme`… |

`catalog` is deliberately **not persisted**: it is rebuilt from the seed modules on every load, so
content changes ship without clearing anyone's storage, and localStorage only holds user data.

### Derived view models (`features/hiring/hireSelectors.js`)
`selectFreelancerProfiles` combines users + projects + services (via the pure
`buildFreelancerProfiles` in `data/hireBrowse.js`) into hire-page profiles. Because it is a memoised
selector over live state, a project published or co-owned after load appears in that creator's
work strip immediately. Also: `selectServiceCards`, `selectFreelancerCountries`,
`selectJobsCompletedByUser`.

## Marketplace: bidding, auctions and the platform fee
- **Fee rule** (`features/marketplace/fees.js`): every finished sale pays a **30% platform fee**
  (`PLATFORM_FEE_RATE`), taken from the seller's / freelancer's amount; **Pro members pay 0%**.
  `feeBreakdown(amount, isPro)` → `{ amount, rate, fee, payout }` is the only place the maths lives.
- **Art auctions** (`auctions` slice + `auctionLogic.js`): highest bid at `endsAt` wins; next bid
  must be ≥ top bid + increment (or the starting bid); sellers can't bid; the leader can't outbid
  themselves; cancel only without bids. Status (`live / sold / unsold / cancelled`) is derived
  from time — pages pass a ticking `now` from `useNow()`.
- **Job bidding** (`hiring.jobBids`): a reverse auction — freelancers bid price + delivery days on
  freelance jobs; the client accepts one bid (job becomes hired, others declined).
- **Platform ledger** (`marketplaceSelectors.selectPlatformEarnings(state, now)`): sums fees from
  sold auctions and accepted job bids; shown in Dashboard › Bids & Auctions.

## Conventions
- **Selectors are the API.** Lookups take `(state, key)` and are backed by memoised `Map`s
  (`createSelector`), e.g. `useAppSelector((s) => selectServiceById(s, id))`.
- **Derived data is computed, never stored** (counts, filtered lists, view models).
- **Reducers stay pure**; ids/timestamps are produced in `prepare` callbacks.
- **Side effects** (persistence) live in the listener middleware; simulated network work
  (message replies) uses `createAsyncThunk`.
- **`data/` holds seeds and constants only.** Taxonomies (`FIELDS`, `TOOLS`, `SORT_OPTIONS`,
  hire categories, badge colours) are static configuration and may be imported by UI code;
  entities (users, projects, jobs, services, articles…) are read through selectors.

## Tests
`npm test` (Vitest) covers reducers, selectors and store wiring: hiring (jobs, applications,
saved creatives, profile memoisation, live work strips), catalog lookups, auth demo flows,
resources actions, and persistence (round-trip, version/corruption handling, quota warning,
reset safety, debounced listener writes). `npm run lint` runs ESLint (react, react-hooks).
