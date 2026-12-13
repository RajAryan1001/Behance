import { combineReducers, configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/auth/authSlice'
import projectsReducer from '../features/projects/projectsSlice'
import usersReducer from '../features/users/usersSlice'
import searchReducer from '../features/search/searchSlice'
import moodboardsReducer from '../features/moodboards/moodboardsSlice'
import socialReducer from '../features/social/socialSlice'
import messagesReducer from '../features/messages/messagesSlice'
import notificationsReducer from '../features/notifications/notificationsSlice'
import hiringReducer from '../features/hiring/hiringSlice'
import resourcesReducer from '../features/resources/resourcesSlice'
import catalogReducer from '../features/catalog/catalogSlice'
import auctionsReducer from '../features/auctions/auctionsSlice'
import uiReducer from '../features/ui/uiSlice'
import { listenerMiddleware } from './listeners'
import { loadState, trackState } from './persist'
import { installSessionExpiryHandler } from './bootstrap'

export const rootReducer = combineReducers({
  auth: authReducer,
  projects: projectsReducer,
  users: usersReducer,
  search: searchReducer,
  moodboards: moodboardsReducer,
  social: socialReducer,
  messages: messagesReducer,
  notifications: notificationsReducer,
  hiring: hiringReducer,
  resources: resourcesReducer,
  catalog: catalogReducer,
  auctions: auctionsReducer,
  ui: uiReducer,
})

/** Factory used by the app and by tests (tests pass their own preloaded state, no storage). */
export function makeStore(preloadedState = loadState()) {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefault) =>
      getDefault({
        // Confirm dialogs carry the (thunk) actions to run on confirm
        serializableCheck: { ignoredPaths: ['ui.modal'], ignoredActions: ['ui/openModal'] },
      }).prepend(listenerMiddleware.middleware),
  })
  store.subscribe(() => trackState(store.getState()))
  return store
}

export const store = makeStore()
installSessionExpiryHandler(store)
