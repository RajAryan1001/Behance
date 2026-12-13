import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Globe, Check } from 'lucide-react'
import Dropdown from '../common/Dropdown'
import { openModal, updateSettings } from '../../features/ui/uiSlice'

const Caret = () => <svg width="7" height="4" viewBox="0 0 7 4" aria-hidden><path d="M0 0h7L3.5 4z" fill="currentColor" /></svg>
const LANGS = ['English', 'Español', 'Français', 'Deutsch', 'हिन्दी', '日本語']

// 33px fixed bottom bar used on full-height app views (Jobs), as on the reference.
export default function SlimFooter() {
  const dispatch = useAppDispatch()
  const language = useAppSelector((s) => s.ui.settings.language)
  const item = 'text-[11px] font-bold leading-none text-[#707070] hover:text-ink dark:text-neutral-400 dark:hover:text-white'
  const sep = <span className="h-4 w-px bg-line dark:bg-neutral-700" aria-hidden />
  return (
    <footer className="fixed inset-x-0 bottom-0 z-30 h-[33px] border-t border-line bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div className="flex h-full items-center gap-[18px] overflow-x-auto px-6 scrollbar-none">
        <Dropdown menuClassName="bottom-full mb-2 mt-0" trigger={({ toggle }) => (
          <button onClick={toggle} className={`${item} inline-flex items-center gap-1 whitespace-nowrap`}>More CreativeHub <Caret /></button>
        )}>
          {[['/info/about', 'About CreativeHub'], ['/info/blog', 'Blog'], ['/info/careers', 'Careers'], ['/info/app', 'Download the App'], ['/info/contact', 'Contact Us']].map(([to, l]) => (
            <Link key={to} to={to} data-close className="menu-item">{l}</Link>
          ))}
        </Dropdown>
        {sep}
        <Dropdown menuClassName="bottom-full mb-2 mt-0" trigger={({ toggle }) => (
          <button onClick={toggle} className={`${item} inline-flex items-center gap-1.5 whitespace-nowrap`}><Globe size={14} strokeWidth={1.8} /> {language} <Caret /></button>
        )}>
          {LANGS.map((l) => (
            <button key={l} data-close className="menu-item" onClick={() => dispatch(updateSettings({ language: l }))}>{l} {language === l && <Check size={14} className="ml-auto text-brand" />}</button>
          ))}
        </Dropdown>
        {sep}
        <Link to="/pro" className={`${item} whitespace-nowrap`}>Try CreativeHub Pro</Link>
        {sep}
        <Link to="/info/terms" className={item}>TOU</Link>
        <Link to="/info/privacy" className={item}>Privacy</Link>
        <Link to="/info/community" className={item}>Community</Link>
        <Link to="/info/help" className={item}>Help</Link>
        <button onClick={() => dispatch(openModal({ type: 'cookies' }))} className={`${item} whitespace-nowrap`}>Cookie preferences</button>
        <Link to="/info/privacy-choices" className={`${item} whitespace-nowrap`}>Do not sell or share my personal information</Link>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[12px] font-extrabold text-ink dark:text-white">
          <span className="flex h-[18px] w-[18px] items-center justify-center rounded bg-brand text-[8px] text-white">Ch</span> CreativeHub
        </span>
      </div>
    </footer>
  )
}
