// App-wide actions every slice can react to. Kept in a module with no imports so slices and the
// bootstrap code can both use them without circular-import problems.
import { createAction } from '@reduxjs/toolkit'

/** All data loaded from the API (see app/bootstrap.js for the payload shape). */
export const dataLoaded = createAction('app/dataLoaded')

/** Wipe everything that belongs to the signed-in user (logout, account deleted, session expired). */
export const clearUserData = createAction('app/clearUserData')
