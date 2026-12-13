import { configureStore } from '@reduxjs/toolkit'
import { rootReducer } from '../app/store'

/** A fresh store with the real root reducer and no persistence side effects. */
export const makeTestStore = (preloadedState) => configureStore({ reducer: rootReducer, preloadedState })
