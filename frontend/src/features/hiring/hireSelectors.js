import { createSelector } from '@reduxjs/toolkit'
import { selectAllProjects } from '../projects/projectsSlice'
import { selectAllUsers } from '../users/usersSlice'
import { ME_ID } from '../auth/authSlice'
import { selectServices } from '../catalog/catalogSlice'
import { buildFreelancerProfiles, buildServiceCards } from '../../data/hireBrowse'

// Hire-page view models derived from live store state (memoised; recomputed only when the
// underlying users / projects / services change — e.g. after a creator publishes a project).
const selectCreators = createSelector([selectAllUsers], (users) => users.filter((u) => u.id !== ME_ID))

export const selectFreelancerProfiles = createSelector(
  [selectCreators, selectAllProjects, selectServices],
  (users, projects, services) => buildFreelancerProfiles(users, projects, services),
)

export const selectServiceCards = createSelector([selectServices], (services) => buildServiceCards(services))

export const selectFreelancerCountries = createSelector([selectFreelancerProfiles], (profiles) =>
  [...new Set(profiles.map((f) => f.country))].sort(),
)

export const selectJobsCompletedByUser = createSelector([selectFreelancerProfiles], (profiles) =>
  Object.fromEntries(profiles.map((f) => [f.userId, f.jobsCompleted])),
)
