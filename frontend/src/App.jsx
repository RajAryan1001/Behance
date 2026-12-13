import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from './app/hooks'
import { bootstrap } from './app/bootstrap'
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'
import RequireAuth from './routes/RequireAuth'
import ModalRoot from './components/common/ModalRoot'
import Toasts from './components/common/Toasts'
import ProjectModalRoute from './components/project/ProjectModalRoute'

import Home from './pages/Home'
import HireBrowse from './pages/HireBrowse'
import JobType from './pages/JobType'
import HireLanding from './pages/HireLanding'
import Auctions from './pages/Auctions'
import AuctionDetail from './pages/AuctionDetail'
import AuctionNew from './pages/AuctionNew'
import Discover from './pages/Discover'
import ForYou from './pages/ForYou'
import BestOf from './pages/BestOf'
import FieldsIndex from './pages/FieldsIndex'
import FieldPage from './pages/FieldPage'
import Search from './pages/Search'
import ProjectPage from './pages/ProjectPage'
import Profile from './pages/Profile'
import Freelancers from './pages/Freelancers'
import Jobs from './pages/Jobs'
import Services from './pages/Services'
import ServiceDetail from './pages/ServiceDetail'
import Moodboards from './pages/Moodboards'
import MoodboardDetail from './pages/MoodboardDetail'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import Onboarding from './pages/auth/Onboarding'
import Upload from './pages/Upload'
import Dashboard from './pages/Dashboard'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'
import Pro from './pages/Pro'
import Info from './pages/Info'
import PostJob from './pages/PostJob'
import ResourcesLayout from './layouts/ResourcesLayout'
import ResourcesOverview from './pages/resources/Overview'
import CareerGuides from './pages/resources/CareerGuides'
import Commissions from './pages/resources/Commissions'
import Apprenticeship from './pages/resources/Apprenticeship'
import ArticlePage from './pages/resources/ArticlePage'
import CoursePage from './pages/resources/CoursePage'
import LivePage from './pages/resources/LivePage'

function BootScreen({ status, error }) {
  const dispatch = useAppDispatch()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      {status === 'error' ? (
        <>
          <h1 className="font-display text-2xl font-extrabold">Can’t load CreativeHub</h1>
          <p className="max-w-md text-sm text-ink-soft">{error}</p>
          {import.meta.env.DEV && <p className="max-w-md text-xs text-ink-mute">Start the API with <code>npm run dev</code> in the <code>backend</code> folder.</p>}
          <button className="btn-primary" onClick={() => dispatch(bootstrap())}>Try again</button>
        </>
      ) : (
        <>
          <span className="h-9 w-9 animate-spin rounded-full border-4 border-brand/20 border-t-brand" aria-hidden />
          <p className="text-sm text-ink-soft">{status === 'waking' ? 'Waking up the server — the first visit after a quiet spell can take up to a minute…' : 'Loading CreativeHub…'}</p>
        </>
      )}
    </div>
  )
}

export default function App() {
  const location = useLocation()
  const dispatch = useAppDispatch()
  const theme = useAppSelector((s) => s.ui.theme)
  const boot = useAppSelector((s) => s.auth.status)
  const bootError = useAppSelector((s) => s.auth.error)

  useEffect(() => {
    dispatch(bootstrap())
  }, [dispatch])
  // When a project card is clicked inside a grid we keep the grid rendered underneath (Behance-style overlay).
  const background = location.state?.background

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  useEffect(() => {
    if (!background) window.scrollTo(0, 0)
  }, [location.pathname]) // eslint-disable-line react-hooks/exhaustive-deps

  if (boot !== 'ready') return <BootScreen status={boot} error={bootError} />

  return (
    <>
      <Routes location={background || location}>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="discover" element={<Discover />} />
          <Route path="for-you" element={<ForYou />} />
          <Route path="following" element={<ForYou initialTab="following" />} />
          <Route path="best-of-behance" element={<BestOf />} />
          <Route path="fields" element={<FieldsIndex />} />
          <Route path="fields/:category" element={<FieldPage />} />
          <Route path="search" element={<Search />} />
          <Route path="project/:slug" element={<ProjectPage />} />
          <Route path="profile/:username" element={<Profile />} />
          <Route path="freelancers" element={<Freelancers />} />
          <Route path="hire" element={<HireLanding />} />
          <Route path="info/hiring" element={<Navigate to="/hire" replace />} />
          <Route path="hire/browse" element={<HireBrowse />} />
          <Route path="hire/services" element={<HireBrowse />} />
          <Route path="hire/jobs" element={<JobType />} />
          <Route path="auctions" element={<Auctions />} />
          <Route path="auctions/:id" element={<AuctionDetail />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<Jobs />} />
          <Route path="pro" element={<Pro />} />
          <Route path="start-pro" element={<Pro />} />
          <Route path="info/:slug" element={<Info />} />
          <Route path="resources" element={<ResourcesLayout />}>
            <Route index element={<ResourcesOverview />} />
            <Route path="guides" element={<CareerGuides />} />
            <Route path="commissions" element={<Commissions />} />
            <Route path="commissions/:id" element={<Commissions />} />
            <Route path="apprenticeship" element={<Apprenticeship />} />
            <Route path="articles/:slug" element={<ArticlePage />} />
            <Route path="courses/:slug" element={<CoursePage />} />
            <Route path="live/:id" element={<LivePage />} />
          </Route>
          <Route path="services" element={<Services />} />
          <Route path="services/:id" element={<ServiceDetail />} />
          <Route path="moodboards/:id" element={<MoodboardDetail />} />
          <Route element={<RequireAuth />}>
            <Route path="moodboards" element={<Moodboards />} />
            <Route path="messages" element={<Messages />} />
            <Route path="messages/:id" element={<Messages />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="upload" element={<Upload />} />
            <Route path="jobs/new" element={<PostJob />} />
            <Route path="auctions/new" element={<AuctionNew />} />
            <Route path="project/:slug/edit" element={<Upload />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<AuthLayout />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
          <Route element={<RequireAuth />}>
            <Route path="onboarding" element={<Onboarding />} />
          </Route>
        </Route>
      </Routes>

      {background && (
        <Routes>
          <Route path="project/:slug" element={<ProjectModalRoute />} />
        </Routes>
      )}

      <ModalRoot />
      <Toasts />
    </>
  )
}
