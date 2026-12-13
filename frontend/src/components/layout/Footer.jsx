import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Globe, Instagram, Twitter, Facebook, Linkedin, Moon, Sun, Check } from 'lucide-react'
import Logo from '../common/Logo'
import Dropdown from '../common/Dropdown'
import { openModal, toggleTheme, updateSettings } from '../../features/ui/uiSlice'

const Pinterest = ({ size = 20, strokeWidth, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden {...p}>
    <path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.2-5s-.3-.6-.3-1.5c0-1.4.8-2.4 1.8-2.4.9 0 1.3.6 1.3 1.4 0 .9-.5 2.2-.8 3.4-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.6-1.8-4.4-4.5-4.4-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4l.1.4-.3 1.1c0 .2-.2.2-.4.1-1.3-.6-2.1-2.5-2.1-4.1 0-3.3 2.4-6.4 7-6.4 3.7 0 6.5 2.6 6.5 6.1 0 3.6-2.3 6.6-5.5 6.6-1.1 0-2.1-.6-2.4-1.2l-.7 2.5c-.2.9-.9 2.1-1.3 2.8A10 10 0 1 0 12 2z" />
  </svg>
)

const COLS = [
  { title: 'Built For Creatives', links: [['/pro', 'Try CreativeHub Pro'], ['/discover', 'Find Inspiration'], ['/jobs', 'Get Hired'], ['/auctions', 'Sell Creative Assets'], ['/services', 'Sell Freelance Services']] },
  { title: 'Find Talent', links: [['/hire/jobs', 'Post a Job'], ['/freelancers?field=graphic-design', 'Graphic Designers'], ['/freelancers?field=photography', 'Photographers'], ['/freelancers?field=motion-graphics', 'Video Editors'], ['/freelancers?field=web-design', 'Web Designers'], ['/freelancers?field=illustration', 'Illustrators']] },
  { title: 'CreativeHub', links: [['/info/about', 'About CreativeHub'], ['/info/app', 'Download the App'], ['/info/blog', 'Blog'], ['/info/careers', 'Careers'], ['/info/help', 'Help Center'], ['/info/contact', 'Contact Us'], ['/info/popular-searches', 'Popular Search Terms'], ['/login', 'Login']] },
]
const SOCIAL = [
  ['Instagram', Instagram, 'https://www.instagram.com/'],
  ['Twitter', Twitter, 'https://x.com/'],
  ['Pinterest', Pinterest, 'https://www.pinterest.com/'],
  ['Facebook', Facebook, 'https://www.facebook.com/'],
  ['LinkedIn', Linkedin, 'https://www.linkedin.com/'],
]
const LANGS = ['English', 'Español', 'Français', 'Deutsch', 'हिन्दी', '日本語']

export default function Footer() {
  const dispatch = useAppDispatch()
  const theme = useAppSelector((s) => s.ui.theme)
  const language = useAppSelector((s) => s.ui.settings.language)
  const link = 'text-[16px] leading-5 text-white hover:underline'
  return (
    <footer className="bg-[#191919] text-white">
      <div className="mx-auto max-w-[2560px] px-6 pb-14 pt-20 sm:px-[50px]">
        <div className="grid gap-12 md:grid-cols-[190px_repeat(4,minmax(0,250px))]">
          <Logo light size="text-[30px]" />
          {COLS.map((c) => (
            <div key={c.title}>
              <h4 className="text-[15px] font-bold leading-5">{c.title}</h4>
              <ul className="mt-[38px] space-y-5">
                {c.links.map(([to, label]) => (
                  <li key={label}><Link to={to} className={link}>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4 className="text-[15px] font-bold leading-5">Social</h4>
            <ul className="mt-[38px] space-y-5">
              {SOCIAL.map(([label, Icon, href]) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer" className={`${link} inline-flex items-center gap-3`}>
                    <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white text-[#191919]"><Icon size={13} strokeWidth={2.2} /></span> {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-24 border-t border-[#5a5a5a] pt-12">
          <div className="grid items-start gap-y-5 md:grid-cols-[190px_1fr]">
            <span className="flex h-6 items-center gap-2 text-[17px] font-bold"><span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-[11px] font-extrabold">Ch</span> CreativeHub</span>
            <div className="space-y-5">
              <p className="text-[16px] leading-6">© {new Date().getFullYear()} CreativeHub. All rights reserved. <span className="text-white/50">· Frontend demo — no real accounts or payments.</span></p>
              <ul className="flex flex-wrap items-center gap-x-9 gap-y-3 text-[16px]">
                <li>
                  <Dropdown className="text-ink" menuClassName="bottom-full mb-2 mt-0" trigger={({ toggle }) => (
                    <button onClick={toggle} className="inline-flex items-center gap-1.5 text-white hover:underline"><Globe size={18} /> {language} <svg width="7" height="4" viewBox="0 0 7 4" aria-hidden><path d="M0 0h7L3.5 4z" fill="currentColor" /></svg></button>
                  )}>
                    {LANGS.map((l) => (
                      <button key={l} data-close className="menu-item" onClick={() => dispatch(updateSettings({ language: l }))}>
                        {l} {language === l && <Check size={14} className="ml-auto text-brand" />}
                      </button>
                    ))}
                  </Dropdown>
                </li>
                <li><Link to="/info/terms" className="hover:underline">TOU</Link></li>
                <li><Link to="/info/privacy" className="hover:underline">Privacy</Link></li>
                <li><Link to="/info/community" className="hover:underline">Community</Link></li>
                <li><button onClick={() => dispatch(openModal({ type: 'cookies' }))} className="hover:underline">Cookie preferences</button></li>
                <li><Link to="/info/privacy-choices" className="hover:underline">Do not sell or share my personal information</Link></li>
                <li><button onClick={() => dispatch(toggleTheme())} className="inline-flex items-center gap-1.5 hover:underline">{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />} {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
