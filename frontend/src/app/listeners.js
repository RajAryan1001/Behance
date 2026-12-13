import { createListenerMiddleware, isRejected } from '@reduxjs/toolkit'
import { pushToast } from '../features/ui/uiSlice'
import { PERSISTED_SLICES, writeState } from './persist'

/**
 * Side effects that react to Redux actions live here instead of inside components.
 *
 * Persistence: after any action that changed a persisted slice, wait 250 ms of quiet
 * (cancelActiveListeners debounces bursts such as typing) and write the persisted slices to
 * localStorage. A `pagehide` flush in persist.js covers tabs closed inside that window.
 */
export const listenerMiddleware = createListenerMiddleware()

const persistedSliceChanged = (_action, current, previous) => PERSISTED_SLICES.some((k) => current[k] !== previous[k])

listenerMiddleware.startListening({
  predicate: persistedSliceChanged,
  effect: async (_action, api) => {
    api.cancelActiveListeners()
    await api.delay(250)
    const ok = writeState(api.getState())
    if (ok === 'quota') {
      api.dispatch(pushToast({ type: 'error', message: 'Browser storage is full — some changes (like large images) may not persist.' }))
    }
  },
})

/**
 * API errors: any failed request thunk shows its server message as an error toast, so components
 * that fire-and-forget (appreciate, follow, save…) never fail silently. Forms that show errors
 * inline (sign in, register, reset password) and the startup load are excluded.
 */
const QUIET = [/^auth\/(login|register|changePassword|deleteAccount)/, /^app\//, /^projects\/(registerView|fetchBySlug)/, /^messages\/markRead/]
listenerMiddleware.startListening({
  predicate: (action) => isRejected(action) && !action.meta?.condition && !action.meta?.aborted && !QUIET.some((rx) => rx.test(action.type)),
  effect: (action, api) => {
    api.dispatch(pushToast({ type: 'error', message: action.payload?.message || action.error?.message || 'Something went wrong' }))
  },
})
