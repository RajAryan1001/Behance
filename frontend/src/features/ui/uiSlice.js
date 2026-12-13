import { createSlice } from '@reduxjs/toolkit'
import { uid } from '../../utils/format'

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: 'light',
    modal: null, // { type: 'saveToMoodboard' | 'share' | 'hire' | 'message' | 'confirm' | 'login', props }
    mobileNavOpen: false,
    filterPanelOpen: false,
    gridLayout: 'grid', // grid | masonry
    openDropdown: null,
    toasts: [],
    settings: { emailNotifications: true, pushNotifications: true, showMature: false, language: 'English', autoplay: true },
  },
  reducers: {
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
    },
    setTheme(state, { payload }) {
      state.theme = payload
    },
    openModal(state, { payload }) {
      state.modal = payload
    },
    closeModal(state) {
      state.modal = null
    },
    setMobileNav(state, { payload }) {
      state.mobileNavOpen = payload
    },
    setGridLayout(state, { payload }) {
      state.gridLayout = payload
    },
    toggleFilterPanel(state) {
      state.filterPanelOpen = !state.filterPanelOpen
    },
    setOpenDropdown(state, { payload }) {
      state.openDropdown = payload
    },
    pushToast: {
      reducer(state, { payload }) {
        state.toasts.push(payload)
      },
      // duration: ms before auto-dismiss (default 3.2 s); 0 keeps it until closed
      prepare({ message, type = 'success', duration = 3200 }) {
        return { payload: { id: uid('t'), message, type, duration } }
      },
    },
    dismissToast(state, { payload }) {
      state.toasts = state.toasts.filter((t) => t.id !== payload)
    },
    updateSettings(state, { payload }) {
      Object.assign(state.settings, payload)
    },
  },
})

export const {
  toggleTheme, setTheme, openModal, closeModal, setMobileNav, toggleFilterPanel, setGridLayout, setOpenDropdown, pushToast, dismissToast, updateSettings,
} = uiSlice.actions
export default uiSlice.reducer
