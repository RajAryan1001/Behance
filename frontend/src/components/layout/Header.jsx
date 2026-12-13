import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Bell, ChevronDown, Menu, MessageCircle, Moon, Sun, X, LayoutDashboard, User, Settings, LogOut, Bookmark, Briefcase, Upload } from 'lucide-react'
import Logo from '../common/Logo'
import Dropdown from '../common/Dropdown'
import Avatar from '../common/Avatar'
import SearchBox from './SearchBox'
import DemoBadge from '../common/DemoBadge'
import { logout, selectCurrentUser } from '../../features/auth/authSlice'
import { selectUnreadCount } from '../../features/notifications/notificationsSlice'
import { selectUnreadMessages } from '../../features/messages/messagesSlice'
import { pushToast, setMobileNav, toggleTheme } from '../../features/ui/uiSlice'

// Behance-style primary nav: 55px strip, 16px/600 labels, 2px underline on the active item.
const navItem = (active, clear = false) =>
  `relative flex h-[55px] items-center gap-[7px] text-[16px] font-semibold leading-none transition-colors ${clear ? 'text-white' : 'text-ink dark:text-white'} ${
    active ? `after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] ${clear ? 'after:bg-white' : 'after:bg-ink dark:after:bg-white'}` : 'hover:opacity-70'
  }`

// Pages whose hero runs underneath a transparent header until the user scrolls
const CLEAR_HEADER_PATHS = ['/pro', '/start-pro']

function useScrolled(enabled) {
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 10)
  useEffect(() => {
    if (!enabled) return undefined
    const on = () => setScrolled(window.scrollY > 10)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [enabled])
  return scrolled
}

function NavMenu({ label, items, active, clear }) {
  return (
    <Dropdown
      trigger={({ toggle, open }) => (
        <button onClick={toggle} aria-expanded={open} className={navItem(active, clear)}>
          {label} <ChevronDown size={18} strokeWidth={2.25} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      )}
      menuClassName="mt-0 w-[210px] rounded-lg py-4"
    >
      {items.map((it, i) =>
        it.divider ? (
          <div key={`d${i}`} className="my-3 border-t border-line dark:border-neutral-800" />
        ) : (
          <Link key={it.to} to={it.to} data-close className={`block whitespace-nowrap px-6 py-[7px] text-[15px] font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 ${it.isActive ? 'text-brand' : 'text-ink dark:text-white'}`}>
            {it.label}
          </Link>
        ),
      )}
    </Dropdown>
  )
}

export default function Header() {
  const user = useAppSelector(selectCurrentUser)
  const theme = useAppSelector((s) => s.ui.theme)
  const unread = useAppSelector(selectUnreadCount)
  const unreadMsgs = useAppSelector(selectUnreadMessages)
  const mobileOpen = useAppSelector((s) => s.ui.mobileNavOpen)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const overlayPage = CLEAR_HEADER_PATHS.includes(pathname)
  const scrolled = useScrolled(overlayPage)
  const clear = overlayPage && !scrolled && !mobileOpen
  const exploreActive = ['/', '/discover', '/for-you', '/following', '/best-of-behance'].includes(pathname) || pathname.startsWith('/fields')

  const resources = [
    { to: '/resources', label: 'Overview' },
    { to: '/resources/guides', label: 'Career Guides' },
    { to: '/resources/commissions', label: 'Commissioned Projects' },
    { to: '/resources/apprenticeship', label: 'Creative Apprenticeship' },
  ]
  const hireMode = new URLSearchParams(search).get('mode')
  const hire = [
    { to: '/hire/browse', label: 'Browse Freelancers', isActive: pathname === '/hire/browse' && hireMode !== 'services' },
    { to: '/hire/services', label: 'Browse Services', isActive: pathname === '/hire/services' || hireMode === 'services' },
    { to: '/auctions', label: 'Art Auctions', isActive: pathname.startsWith('/auctions') },
    { divider: true },
    { to: '/hire/jobs', label: 'Post Job', isActive: pathname === '/hire/jobs' || pathname === '/jobs/new' },
    { divider: true },
    { to: '/hire', label: 'Freelance Hiring', isActive: pathname === '/hire' },
  ]

  const doLogout = () => {
    dispatch(logout())
    dispatch(pushToast({ message: 'Signed out of demo account' }))
    navigate('/')
  }

  return (
    <header data-clear={clear || undefined} className={`sticky top-0 z-40 h-[55px] border-b transition-colors duration-200 ${clear ? 'border-transparent bg-transparent' : 'border-line bg-white dark:border-neutral-800 dark:bg-neutral-950'}`}>
      <div className="flex h-full items-center px-4 sm:px-6">
        <button className={`icon-btn -ml-2 mr-1 lg:hidden ${clear ? 'text-white hover:bg-white/10' : ''}`} onClick={() => dispatch(setMobileNav(true))} aria-label="Open menu"><Menu size={22} /></button>
        <Logo light={clear} />

        <nav className="ml-6 hidden h-full items-center gap-6 lg:flex" aria-label="Primary">
          <NavLink to="/" className={() => navItem(exploreActive, clear)}>Explore</NavLink>
          <NavLink to="/jobs" className={({ isActive }) => navItem(isActive, clear)}>Jobs</NavLink>
          <NavMenu label="Resources" items={resources} active={pathname.startsWith('/resources')} clear={clear} />
          <span className={`h-6 w-px ${clear ? 'bg-white/30' : 'bg-line dark:bg-neutral-700'}`} aria-hidden />
          <NavMenu clear={clear} label="Hire" items={hire} active={['/freelancers', '/services', '/hire', '/auctions'].some((p) => pathname.startsWith(p)) || pathname === '/jobs/new' || pathname === '/info/hiring'} />
        </nav>


        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <Link to="/messages" className={`icon-btn relative ${clear ? 'text-white hover:bg-white/10' : ''}`} aria-label={`Messages${unreadMsgs ? `, ${unreadMsgs} unread` : ''}`}>
                <MessageCircle size={20} />
                {unreadMsgs > 0 && <span className="absolute right-0.5 top-0.5 h-4 min-w-4 rounded-full bg-brand px-1 text-[10px] font-bold leading-4 text-white">{unreadMsgs}</span>}
              </Link>
              <Link to="/notifications" className={`icon-btn relative ${clear ? 'text-white hover:bg-white/10' : ''}`} aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
                <Bell size={20} />
                {unread > 0 && <span className="absolute right-0.5 top-0.5 h-4 min-w-4 rounded-full bg-red-500 px-1 text-[10px] font-bold leading-4 text-white">{unread}</span>}
              </Link>
              <Link to="/upload" className="btn-primary btn-sm ml-1 hidden h-8 px-5 sm:inline-flex"><Upload size={14} /> Share Work</Link>
              <Dropdown align="right" className="ml-1" menuClassName="w-64" trigger={({ toggle }) => (
                <button onClick={toggle} aria-label="Account menu" className="rounded-full"><Avatar user={user} size="sm" link={false} /></button>
              )}>
                <div className="flex items-center gap-3 px-4 pb-3 pt-1">
                  <Avatar user={user} link={false} />
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{user.name}</div>
                    <div className="flex items-center gap-1.5 truncate text-xs text-ink-soft">{user.email} <DemoBadge /></div>
                  </div>
                </div>
                <div className="border-t border-line pt-2 dark:border-neutral-800" />
                <Link data-close to={`/profile/${user.username}`} className="menu-item"><User size={16} /> My Profile</Link>
                <Link data-close to="/dashboard" className="menu-item"><LayoutDashboard size={16} /> Dashboard</Link>
                <Link data-close to="/moodboards" className="menu-item"><Bookmark size={16} /> Moodboards</Link>
                <Link data-close to="/dashboard?tab=hiring" className="menu-item"><Briefcase size={16} /> Applications</Link>
                <Link data-close to="/settings" className="menu-item"><Settings size={16} /> Settings</Link>
                <button data-close onClick={() => dispatch(toggleTheme())} className="menu-item">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
                <div className="my-2 border-t border-line dark:border-neutral-800" />
                <button data-close onClick={doLogout} className="menu-item"><LogOut size={16} /> Sign out</button>
              </Dropdown>
            </>
          ) : (
            <>
              <Link
                to="/pro"
                className="hidden h-8 items-center rounded-full px-5 text-[14px] font-semibold text-white sm:inline-flex"
                style={{ backgroundImage: 'linear-gradient(to right, #0188FD 0%, #003BFF 25%, #001FAA 50%, #001FAA 100%)', backgroundSize: '200% 100%', backgroundPosition: '0 0' }}
              >
                Start Free Trial
              </Link>
              <Link to="/login" className={`inline-flex h-8 items-center rounded-full border px-5 text-[14px] font-semibold ${clear ? 'border-white bg-white text-brand hover:bg-neutral-100' : 'border-[#E0EAFF] bg-brand-soft text-brand hover:bg-blue-100 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300'}`}>
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>


      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50 animate-fadeIn" onClick={() => dispatch(setMobileNav(false))} />
          <aside className="absolute inset-y-0 left-0 w-80 max-w-[85vw] overflow-auto bg-white p-5 animate-slideUp dark:bg-neutral-950">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button className="icon-btn" onClick={() => dispatch(setMobileNav(false))} aria-label="Close menu"><X size={20} /></button>
            </div>
            <SearchBox className="mb-4" onDone={() => dispatch(setMobileNav(false))} />
            <nav className="space-y-1" onClick={(e) => e.target.closest('a') && dispatch(setMobileNav(false))}>
              {[
                ['/', 'Explore'], ['/discover', 'Discover'], ['/for-you', 'For You'], ['/best-of-behance', 'Best of CreativeHub'], ['/fields', 'Creative Fields'],
                ['/jobs', 'Jobs'], ['/resources', 'Resources'], ['/hire/browse', 'Find Creatives'], ['/hire/services', 'Services'], ['/auctions', 'Art Auctions'], ['/moodboards', 'Moodboards'], ['/pro', 'CreativeHub Pro'],
                ...(user ? [['/upload', 'Share Work'], ['/dashboard', 'Dashboard'], ['/messages', 'Messages'], ['/notifications', 'Notifications'], ['/settings', 'Settings']] : [['/login', 'Sign In'], ['/register', 'Sign Up']]),
              ].map(([to, label]) => (
                <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `block rounded-lg px-3 py-2.5 text-[15px] font-semibold ${isActive ? 'bg-neutral-100 dark:bg-neutral-800' : 'hover:bg-neutral-50 dark:hover:bg-neutral-900'}`}>{label}</NavLink>
              ))}
            </nav>
            <button className="btn-outline mt-6 w-full" onClick={() => dispatch(toggleTheme())}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
          </aside>
        </div>
      )}
    </header>
  )
}
