import { Outlet, useLocation } from 'react-router-dom'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import SlimFooter from '../components/layout/SlimFooter'

// Full-height "app" views (the job board) use the reference's slim fixed footer instead of the big one.
const isAppView = (path) => path === '/jobs' || path === '/hire/jobs' || (/^\/jobs\/[^/]+$/.test(path) && path !== '/jobs/new')

export default function MainLayout() {
  const { pathname } = useLocation()
  const appView = isAppView(pathname)
  const hire = pathname.startsWith('/hire')
  return (
    <div className={`flex min-h-screen flex-col ${appView ? 'bg-canvas dark:bg-neutral-950' : ''}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 btn-dark">Skip to content</a>
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      {!appView && <Footer />}
      {(pathname.startsWith('/resources') || hire) && <div className="h-[33px]" aria-hidden />}
      {(appView || hire || pathname.startsWith('/resources')) && <SlimFooter />}
    </div>
  )
}
