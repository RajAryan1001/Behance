import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { AlignCenterVertical, ArrowUp, Banknote, Check, ChevronDown, ChevronLeft, ChevronRight, CreditCard, ExternalLink, GripVertical, MessageSquare, Plus, Search, Star, ThumbsUp } from 'lucide-react'
import Img from '../components/common/Img'
import DemoBadge from '../components/common/DemoBadge'
import { cancelPro, selectCurrentUser, startProTrial } from '../features/auth/authSlice'
import { pushToast } from '../features/ui/uiSlice'
import { selectAllUsers } from '../features/users/usersSlice'
import { selectAllJobs } from '../features/hiring/hiringSlice'
import useAuthGate from '../hooks/useAuthGate'
import ProUpsell from '../components/resources/ProUpsell'

// CreativeHub Pro (/pro, /start-pro) — measured from behance.net/pro at 1280px: 646px hero with 70px/600 wide
// title and 22px subline; 60px/600 section titles; three 384×315 "Why upgrade" cards (20px radius, tinted
// borders, 70px icon tiles); themed sections with icon tile, 20px eyebrow and 60px title; 1090×319 feature rows
// (14px radius, 545px media half); 171px gradient stat bands; perks; stories; Free vs Pro plan cards (476px,
// Pro with 2px blue border). Media are original HTML mock-ups built from demo data.

const THEMES = {
  blue: { text: 'text-brand', border: 'border-[rgba(0,87,255,0.2)]', shadow: 'shadow-[0_1px_15px_rgba(0,87,255,0.1)]', bg: 'bg-[linear-gradient(rgba(0,87,255,0.05),rgba(0,87,255,0.02)_50%,rgba(0,87,255,0))]' },
  green: { text: 'text-[#028901]', border: 'border-[rgba(2,137,1,0.2)]', shadow: 'shadow-[0_1px_15px_rgba(2,137,1,0.1)]', bg: 'bg-[linear-gradient(rgba(2,137,1,0.05),rgba(2,137,1,0.02)_50%,rgba(2,137,1,0))]' },
  purple: { text: 'text-[#B125C0]', border: 'border-[rgba(177,37,192,0.2)]', shadow: 'shadow-[0_1px_15px_rgba(177,37,192,0.1)]', bg: 'bg-[linear-gradient(rgba(177,37,192,0.05),rgba(177,37,192,0.02)_50%,rgba(177,37,192,0))]' },
}

const TrendIcon = () => <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 17l6-6 4 4 7-8" /><path d="M14 7h6v6" /></svg>
const MoneyIcon = () => <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M9 4h6l-1.5 3h-3z" /><path d="M10.5 7C6.5 9 5 12.5 5 15.5 5 19 8 21 12 21s7-2 7-5.5C19 12.5 17.5 9 13.5 7" /><path d="M14 11.5c-.5-.8-3.5-1-3.5.6s3.5 1 3.5 2.8c0 1.6-3 1.5-3.6.5M12 10v8" /><path d="M3.5 13c-.8 1.6-.5 3.5.7 4.7M20.5 13c.8 1.6.5 3.5-.7 4.7" /></svg>
const StarIcon = () => <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 7.5l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
const IconTile = ({ theme, children }) => <span className={`flex h-[70px] w-[70px] items-center justify-center rounded-[20px] border bg-white p-[15px] dark:bg-neutral-900 ${THEMES[theme].text} ${THEMES[theme].border} ${THEMES[theme].shadow}`}>{children}</span>

function useTrial() {
  const me = useAppSelector(selectCurrentUser)
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const start = gate(() => {
    dispatch(startProTrial())
      .unwrap()
      .then(() => dispatch(pushToast({ message: 'Pro trial activated — 0% platform fee on your sales' })))
      .catch(() => {})
  }, 'Sign in to start your free trial')
  const cancel = () => {
    dispatch(cancelPro())
      .unwrap()
      .then(() => dispatch(pushToast({ message: 'Pro trial cancelled' })))
      .catch(() => {})
  }
  return { active: !!me?.pro, start, cancel }
}

function TrialButton({ variant = 'dark', label = 'Start Free Trial', className = '' }) {
  const { active, start } = useTrial()
  const cls = {
    dark: 'bg-[#191919] text-white hover:bg-black dark:bg-white dark:text-ink',
    light: 'bg-white text-ink hover:bg-neutral-100',
    blue: 'bg-brand text-white hover:bg-brand-dark',
  }[variant]
  if (active) return <span className={`inline-flex h-10 items-center rounded-full px-7 font-sans text-[16px] font-semibold ${variant === 'light' ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10'} ${className}`}>✓ Pro trial active</span>
  return <button onClick={start} className={`inline-flex h-10 items-center rounded-full px-7 font-sans text-[16px] font-semibold ${cls} ${className}`}>{label}</button>
}
const outlineBtn = 'inline-flex h-10 items-center rounded-full border border-line bg-white px-7 font-sans text-[16px] font-semibold text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white'
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

// ---------- Original mock-ups for each feature row (generic UI drawn with demo data) ----------
const MEDIA_BG = {
  boost: 'radial-gradient(60% 75% at 0% 100%, #18b4ff 0%, #0a5cff 35%, transparent 70%), radial-gradient(55% 60% at 100% 100%, #0f8aa0 0%, transparent 65%), linear-gradient(#070b10, #070b10)',
  traffic: 'radial-gradient(55% 70% at 100% 45%, #c0281b 0%, transparent 60%), radial-gradient(50% 50% at 80% 100%, #f08a3a 0%, transparent 60%), radial-gradient(45% 55% at 0% 100%, #127f7a 0%, transparent 62%), #030303',
  schedule: 'radial-gradient(50% 70% at 0% 100%, #18c2c8 0%, #0d4f9e 40%, transparent 70%), radial-gradient(40% 50% at 100% 100%, #c2571b 0%, transparent 60%), #040506',
  pricing: 'radial-gradient(55% 80% at 0% 100%, #18b4ff 0%, #0a4dff 40%, transparent 72%), radial-gradient(45% 60% at 100% 100%, #0f7f8a 0%, transparent 65%), #06090c',
  jobs: 'radial-gradient(70% 80% at 80% 100%, #f06a1a 0%, #b4280f 35%, transparent 70%), radial-gradient(50% 60% at 100% 0%, #5a1208 0%, transparent 70%), #0a0705',
  fees: 'radial-gradient(55% 75% at 0% 100%, #18b4ff 0%, #0a4dff 40%, transparent 72%), #05070b',
  dark: 'radial-gradient(55% 75% at 0% 100%, #2550ff 0%, transparent 65%), radial-gradient(50% 60% at 100% 100%, #b03bb8 0%, transparent 65%), #08060d',
  sections: 'radial-gradient(55% 75% at 100% 100%, #18b4ff 0%, transparent 65%), radial-gradient(45% 60% at 0% 0%, #3b1a6b 0%, transparent 70%), #06070c',
  button: 'radial-gradient(60% 80% at 10% 100%, #18c2ff 0%, #0a4dff 40%, transparent 72%), radial-gradient(40% 50% at 100% 100%, #0f7f8a 0%, transparent 65%), #06090c',
  site: 'radial-gradient(50% 80% at 0% 100%, #2550ff 0%, transparent 65%), radial-gradient(60% 70% at 100% 100%, #b03bb8 0%, transparent 65%), #050507',
}
const card = 'absolute bg-white text-[#191919] shadow-[0_10px_30px_rgba(0,0,0,0.35)]'
const fadeR = { WebkitMaskImage: 'linear-gradient(90deg,#000 75%,transparent)', maskImage: 'linear-gradient(90deg,#000 75%,transparent)' }

// Fixed 545×319 canvas, scaled to the media box width so the mock-up keeps its proportions everywhere
function ScaleBox({ children }) {
  const ref = useRef(null)
  const [k, setK] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setK(el.clientWidth / 545)
    update()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="relative w-full overflow-hidden" style={{ height: 319 * k }}>
      <div className="absolute left-0 top-0 origin-top-left font-sans" style={{ width: 545, height: 319, transform: `scale(${k})` }}>{children}</div>
    </div>
  )
}

function Mock({ kind }) {
  const users = useAppSelector(selectAllUsers)
  const jobs = useAppSelector(selectAllJobs)
  const people = [users[0], users[1], users[3], users[6]]
  switch (kind) {
    case 'boost': return (
      <>
        <div className="absolute left-[290px] top-[31px] h-[171px] w-[218px] overflow-hidden rounded-[10px]" style={{ background: 'radial-gradient(circle at 18% 78%, #ffd03c 0 30%, transparent 31%), radial-gradient(circle at 35% 15%, #ff4b3a 0 32%, transparent 33%), radial-gradient(circle at 85% 30%, #ff5560 0 30%, transparent 31%), radial-gradient(circle at 72% 72%, #3d5bff 0 34%, transparent 35%), radial-gradient(circle at 10% 30%, #5b3dff 0 22%, transparent 23%), #120f2a' }}>
          <span className="absolute right-3 top-3 rounded-full bg-[#5c2310] px-3 py-[5px] text-[10px] font-bold tracking-wide text-white">PROMOTED</span>
        </div>
        <ul className={`${card} left-[61px] top-[67px] w-[281px] rounded-t-[10px]`}>
          {people.map((u, i) => {
            const Ic = [ThumbsUp, MessageSquare, Plus, ThumbsUp][i]
            return (
              <li key={u.id} className="flex h-[70px] items-center gap-[14px] border-b border-[#E5EBF5] px-4 last:border-0" style={i === 3 ? { opacity: 0.9 } : undefined}>
                <span className="relative">
                  <Img src={u.avatar} seed={u.name} alt="" className="h-[42px] w-[42px] rounded-full object-cover" />
                  <span className={`absolute -bottom-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-white text-white ${['bg-[#0057FF]', 'bg-[#9a2df0]', 'bg-[#13b10e]', 'bg-[#0057FF]'][i]}`}><Ic size={9} strokeWidth={3} /></span>
                </span>
                <span><span className="block text-[14px] font-semibold leading-[18px]">{u.name}</span><span className="text-[12px] text-[#707070]">Just now</span></span>
              </li>
            )
          })}
        </ul>
      </>
    )
    case 'traffic': return (
      <>
        <div className={`${card} left-[33px] top-[31px] h-[238px] w-[383px] rounded-[10px] px-[23px] pt-[22px]`}>
          <p className="font-wide text-[17px] font-semibold">Traffic Sources</p>
          <span className="absolute left-[23px] top-[60px] h-[156px] w-[156px] rounded-full" style={{ background: 'conic-gradient(#0057FF 0 24%, #8AAEFF 24% 28%, #5F8BFF 28% 52%, #7FA2FF 52% 68%, #A8C2FF 68% 86%, #D3E0FF 86% 94%, #EEF3FF 94%)', WebkitMask: 'radial-gradient(circle, transparent 50%, #000 51%)', mask: 'radial-gradient(circle, transparent 50%, #000 51%)' }} />
          <ul className="absolute left-[205px] top-[72px] space-y-[14px] text-[12px] font-semibold">{[['CreativeHub For You', '#0057FF'], ['Search Engine', '#5F8BFF'], ['Search', '#A8C2FF']].map(([t, c]) => <li key={t} className="flex items-center gap-2"><span className="h-[9px] w-[9px] rounded-full" style={{ background: c }} />{t}</li>)}</ul>
        </div>
        <div className={`${card} left-[114px] top-[175px] h-[124px] w-[460px] rounded-l-[10px] px-8 pt-[22px]`} style={fadeR}>
          <p className="font-wide text-[17px] font-semibold">Top Search Terms</p>
          <div className="mt-3 flex gap-[10px] text-[13px] font-semibold">{[['logo design', 78], ['branding', 56], ['cerulean', 41]].map(([t, n]) => <span key={t} className="inline-flex h-[40px] shrink-0 items-center gap-2 rounded-[8px] bg-[#E4ECFF] px-4"><Search size={14} className="text-[#707070]" /> {t} <span className="font-normal text-[#707070]">{n}</span></span>)}</div>
        </div>
      </>
    )
    case 'schedule': return (
      <>
        <div className={`${card} left-[73px] top-[35px] h-[300px] w-[240px] rounded-t-[10px] px-6 pt-[22px] text-center`} style={{ background: 'linear-gradient(#fff 70%, #e9e9e9)' }}>
          <p className="font-wide text-[16px] font-semibold">Schedule Publish</p>
          <div className="mt-4 grid grid-cols-7 gap-y-[9px] text-[11.5px]">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="font-semibold">{d}</span>)}
            {[null, null, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30].map((d, i) => <span key={i} className={`mx-auto flex h-[22px] w-[22px] items-center justify-center rounded-[6px] ${d === 14 ? 'bg-[#2D6BEF] font-bold text-white' : ''}`}>{d}</span>)}
          </div>
        </div>
        <div className={`${card} left-[241px] top-[155px] h-[124px] w-[232px] rounded-[8px] px-[34px] pt-[22px]`}>
          <p className="font-wide text-[16px] font-semibold">Set Time</p>
          <span className="mt-3 flex h-[34px] items-center justify-between rounded-[4px] border border-[#b5b5b5] px-[10px] text-[12px] font-semibold">9:30 AM <span className="border-x-[4px] border-t-[5px] border-x-transparent border-t-[#191919]" /></span>
        </div>
      </>
    )
    case 'pricing': return (
      <>
        <div className={`${card} left-[48px] top-[32px] h-[156px] w-[530px] rounded-l-[10px] px-[26px] pt-[22px]`} style={fadeR}>
          <p className="font-wide text-[16px] font-semibold">Based on similar services</p>
          <div className="mt-3 grid grid-cols-3 text-[13px]">
            <div><p className="flex items-center gap-1.5"><Star size={15} className="text-brand" /> Most Common</p><p className="ml-[22px] text-[10px] text-[#707070]">In the past 6 months</p><p className="ml-[22px] mt-2"><span className="align-top text-[10px] font-semibold">US$</span> <span className="text-[17px] font-bold">675</span></p></div>
            <div><p className="flex items-center gap-1.5"><AlignCenterVertical size={15} className="text-brand" /> Average Price</p><p className="ml-[22px] mt-[22px]"><span className="align-top text-[10px] font-semibold">US$</span> <span className="text-[17px] font-bold">720</span></p></div>
            <div><p className="flex items-center gap-1.5"><ArrowUp size={15} className="text-brand" /> Highest Price</p><p className="ml-[22px] mt-[22px]"><span className="align-top text-[10px] font-semibold">US$</span> <span className="text-[17px] font-bold">5,800</span></p></div>
          </div>
        </div>
        <div className={`${card} left-[247px] top-[110px] h-[180px] w-[236px] rounded-[10px] px-5 pt-4`}>
          <p className="font-wide text-[16px] font-semibold">Price Range</p>
          <span className="absolute left-[95px] top-[47px] rounded-[6px] bg-white px-3 py-1 text-[12px] font-bold shadow-md">$650</span>
          <div className="absolute bottom-[34px] left-5 right-5 flex h-[66px] items-end gap-[4px] border-b-2 border-[#5F8BFF]">{[48, 25, 48, 60, 72, 80, 95, 80, 48, 16, 6].map((h, i) => <span key={i} className={`flex-1 rounded-t-[2px] ${i === 5 ? 'bg-[#0050FF]' : 'bg-[#6E95FF]'}`} style={{ height: `${h}%` }} />)}</div>
          <div className="absolute bottom-3 left-5 right-5 flex justify-between text-[10px] font-bold"><span>$300</span><span>$750</span></div>
        </div>
      </>
    )
    case 'jobs': {
      const list = jobs.filter((j) => j.budgetMin).slice(0, 2)
      return (
        <>
          <div className="absolute left-[28px] top-[27px] h-[127px] w-[517px] rounded-l-[10px] bg-white px-6 pt-6 shadow-xl" style={fadeR}><p className="font-wide text-[16px] font-semibold">Your Recommended Freelance Jobs</p></div>
          <div className="absolute left-[50px] top-[89px] flex gap-[10px]" style={fadeR}>
            {list.map((j, i) => (
              <div key={j.id} className="h-[184px] w-[272px] shrink-0 rounded-[8px] border border-[#e6e6e6] bg-white px-[18px] pt-[17px] text-[#191919] shadow-lg">
                <div className="flex items-center justify-between"><span className="rounded-[4px] border border-[#ddd] px-2 py-[3px] text-[10px] font-semibold">{['Website Design', 'Landing Page Design'][i]}</span><span className="text-[10px] text-[#f08a1a]">{[12, 5][i]} days</span></div>
                <p className="mt-3 truncate text-[14px] font-semibold">{j.title}</p>
                <p className="mt-1 text-[13px] font-semibold text-brand">${j.budgetMin.toLocaleString()}-{j.budgetMax.toLocaleString()}</p>
                <p className="mt-2 line-clamp-3 text-[11.5px] leading-[17px]">{j.description || `${j.company} is looking for a freelancer to help with ${j.title.toLowerCase()}, from first concepts to final files.`}</p>
              </div>
            ))}
          </div>
        </>
      )
    }
    case 'fees': return (
      <>
        <div className={`${card} left-[31px] top-[38px] h-[194px] w-[400px] rounded-[10px] px-[26px] pt-[23px]`}>
          <p className="font-wide text-[16px] font-semibold">Your Freelance Project Fees</p>
          {[
            [<span key="a" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111] text-[11px] font-black text-white">Ch</span>, 'CreativeHub platform fee', 'You saved $65 with your Pro membership!', '$65', 'text-[#028901]', true],
            [<span key="b" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6c47ff] text-white"><CreditCard size={14} /></span>, 'Payment processing fee', '*May vary according to payment method', '$363.10', '', false],
            [<span key="c" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0a5cff] text-white"><Banknote size={15} /></span>, 'You get', 'Net of fees', '$12,071.90', 'text-brand', false],
          ].map(([icon, t, sub, amt, color, strike]) => (
            <div key={t} className="mt-[10px] flex items-center gap-3">
              {icon}
              <div className="min-w-0 flex-1"><p className={`text-[12px] font-semibold ${color}`}>{t}</p><p className={`text-[10px] ${color || 'text-[#707070]'}`}>{sub}</p></div>
              <span className={`text-[13px] font-bold ${color} ${strike ? 'line-through' : ''} ${t === 'You get' ? 'text-[16px]' : ''}`}>{amt}</span>
            </div>
          ))}
        </div>
        <div className={`${card} left-[152px] top-[219px] flex h-[42px] w-[340px] items-center justify-between rounded-[8px] px-5 text-[12px] font-semibold`}>Plus no platform fee for your clients <span className="text-[#028901] line-through">$65</span></div>
      </>
    )
    case 'dark': return (
      <>
        {[false, true].map((d) => (
          <div key={String(d)} className={`absolute top-[34px] h-[260px] w-[205px] rounded-[10px] px-5 pt-5 text-center shadow-xl ${d ? 'left-[290px] bg-[#141414] text-white' : 'left-[60px] bg-white text-[#191919]'}`}>
            <span className={`mx-auto flex h-7 w-14 items-center rounded-full p-1 ${d ? 'justify-end bg-[#0057FF]' : 'bg-[#e1e1e1]'}`}><span className="h-5 w-5 rounded-full bg-white" /></span>
            <Img src={users[4].avatar} seed="dark" alt="" className="mx-auto mt-4 h-14 w-14 rounded-full object-cover" />
            <p className="mt-2 text-[14px] font-semibold">{users[4].name}</p>
            <p className={`text-[11px] ${d ? 'text-white/60' : 'text-[#707070]'}`}>{users[4].location}</p>
            <div className="mt-3 grid grid-cols-2 gap-[6px]">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-12 rounded-[4px] ${d ? 'bg-white/15' : 'bg-[#eee]'}`} />)}</div>
          </div>
        ))}
      </>
    )
    case 'sections': return (
      <div className={`${card} left-[60px] top-[34px] h-[285px] w-[420px] rounded-t-[10px] px-6 pt-5`}>
        <p className="font-wide text-[16px] font-semibold">Customize Sections</p>
        {[['Branding', 6], ['Packaging', 4], ['Posters', 9], ['Services', 3]].map(([s, n], i) => (
          <div key={s} className={`mt-3 flex h-[44px] items-center justify-between rounded-[8px] border px-4 text-[13px] ${i === 1 ? 'border-[#0057FF] shadow-[0_4px_14px_rgba(0,87,255,0.2)]' : 'border-[#e1e1e1]'}`}>
            <span className="flex items-center gap-3"><GripVertical size={14} className="text-[#909090]" /> <b className="font-semibold">{s}</b></span><span className="text-[11px] text-[#707070]">{n} projects</span>
          </div>
        ))}
      </div>
    )
    case 'button': return (
      <>
        <div className="absolute left-0 top-[44px] h-[78px] w-[270px] rounded-r-[10px] bg-[#f1f1f1] shadow-xl"><span className="absolute left-[50px] top-[22px] inline-flex h-[32px] items-center gap-2 rounded-full bg-[#0057FF] px-4 text-[13px] font-semibold text-white"><ExternalLink size={14} /> My Personal Website</span></div>
        <div className={`${card} left-[248px] top-[58px] h-[208px] w-[232px] rounded-[10px] px-5 pt-[22px] text-[12px] font-semibold`}>
          <p className="font-wide text-[16px] font-semibold">Customize Button</p>
          {['Link Visits', 'Follows and Appreciations', 'Asset Sales', 'Get Hired'].map((t, i) => <p key={t} className={`mt-[14px] flex items-center gap-2 ${i === 0 ? 'text-[#0057FF]' : ''}`}><span className={`h-[13px] w-[13px] shrink-0 rounded-full border ${i === 0 ? 'border-[4px] border-[#0057FF]' : 'border-[#909090]'}`} />{t}</p>)}
        </div>
      </>
    )
    default: return (
      <>
        <span className="absolute left-[15px] top-[16px] z-10 flex h-[50px] w-[50px] items-center justify-center rounded-[10px] bg-black text-[22px] font-black text-white">Ch</span>
        <div className="absolute left-[41px] top-[40px] h-[300px] w-[327px] overflow-hidden rounded-t-[8px] bg-[#dcdcdc] px-[10px] pt-3 text-[#191919]">
          <p className="flex justify-between text-[6px] font-semibold"><span className="pl-6">WORK · ABOUT/CONTACT</span><span className="text-[7px]">{users[9].name.toUpperCase()}</span><span>Ch · in · ig</span></p>
          <p className="mt-5 text-center font-serif text-[9px] leading-[12px]">My name is {users[9].name.split(' ')[0]}, I design posters<br />and lettering in {users[9].location.split(',')[0]}.</p>
          <div className="mt-5 grid grid-cols-3 gap-[3px]">{[0, 1, 2].map((i) => <Img key={i} src={`https://picsum.photos/seed/pro-site-${i}/200/300`} seed={`site${i}`} alt="" className="h-[200px] w-full object-cover" />)}</div>
        </div>
        <div className="absolute left-[355px] top-[97px] h-[240px] w-[100px] overflow-hidden rounded-t-[6px] bg-[#dcdcdc] px-1.5 pt-3 text-center text-[#191919] shadow-xl">
          <p className="text-[6px] font-semibold">{users[9].name.toUpperCase()}</p>
          <p className="mt-2 font-serif text-[5px]">My name is {users[9].name.split(' ')[0]}, I design posters and lettering.</p>
          <Img src="https://picsum.photos/seed/pro-site-m/120/200" seed="sitem" alt="" className="mt-2 h-[170px] w-full object-cover" />
        </div>
      </>
    )
  }
}

function FeatureRow({ title, text, kind }) {
  return (
    <div className="grid overflow-hidden rounded-[14px] bg-white shadow-[0_1px_15px_rgba(0,87,255,0.05)] dark:bg-neutral-900 md:grid-cols-2">
      <div style={{ background: MEDIA_BG[kind] || MEDIA_BG.site }} aria-hidden><ScaleBox><Mock kind={kind} /></ScaleBox></div>
      <div className="flex flex-col justify-center px-8 py-8 md:px-10">
        <h3 className="text-[20px] font-semibold leading-[30px] tracking-[-0.4px]">{title}</h3>
        <p className="mt-[10px] max-w-[465px] text-[18px] leading-[28px] tracking-[-0.36px]">{text}</p>
      </div>
    </div>
  )
}

function StatBand({ big, text, strong }) {
  return (
    <div className="flex flex-col items-center gap-6 rounded-[14px] p-8 text-white sm:p-12 md:flex-row" style={{ backgroundImage: 'linear-gradient(89.31deg, #0188FD 0%, #003BFF 50%, #001FAA 100%)' }}>
      <span className="shrink-0 font-wide text-[60px] font-extrabold leading-[78px] tracking-[-1.8px] md:border-r md:border-white/30 md:pr-11">{big}</span>
      <p className="max-w-[420px] text-center text-[20px] leading-[25px] md:text-left"><span className="text-white/80">{text} </span><b>{strong}</b></p>
      <span className="md:ml-auto"><TrialButton variant="light" /></span>
    </div>
  )
}

const SECTIONS = [
  { id: 'reach', theme: 'blue', Icon: TrendIcon, eyebrow: 'Expand Your Reach', title: 'Get your work seen by more clients and collaborators', rows: [
    ['Boost your projects', 'Highlight your best work and make sure it reaches the right eyes at the right time.', 'boost', 'blue'],
    ['See who’s viewed your profile and projects', 'Get detailed insights on who’s engaging with your work and how they found you, so you can follow up with potential clients and collaborators.', 'traffic', 'warm'],
    ['Get noticed', 'Schedule your projects to publish at a set day and time to get maximum engagement with your audience.', 'schedule', 'blue'],
  ], stat: ['7 days', 'Try every Pro feature free for', '7 days — cancel anytime in this demo'] },
  { id: 'earn', theme: 'green', Icon: MoneyIcon, eyebrow: 'Earn More', title: 'Get access to more jobs and earn more with each job', rows: [
    ['Confidently price your projects', 'Expert tools designed to guide you on pricing projects as competitively as possible.', 'pricing', 'blue'],
    ['Access exclusive freelance jobs', 'Receive weekly recommendations on freelance jobs that are a best fit for you.', 'jobs', 'warm'],
    ['0% Platform fees', 'Other marketplaces can take a large share of what you earn. With CreativeHub Pro, not only will you pay no platform fees — neither will your clients.', 'fees', 'violet'],
  ], stat: ['0%', 'Pro members keep', '100% of what they earn on CreativeHub'] },
  { id: 'standout', theme: 'purple', Icon: StarIcon, eyebrow: 'Stand Out from the Crowd', title: 'Personalize your profile to showcase your unique brand', rows: [
    ['Go dark', 'Give your profile a sleek, professional look with light and dark options to match your style.', 'dark', 'violet'],
    ['Flexible organization', 'Organize your projects and services with custom sections, making it easy for clients to explore your work.', 'sections', 'blue'],
    ['Drive more engagement', 'Show people the best way to engage with you by adding a custom button to your profile and projects.', 'button', 'blue'],
    ['Your own custom website', 'Build a fully-branded portfolio site from your CreativeHub projects, with hosting included (demo).', 'site', 'violet'],
  ] },
]

const PARTNERS = ['Northwind Cloud', 'Pixel Harbor', 'Kite Learning', 'LUMEN', 'paper plane', 'Saffron Print', 'ORBIT', 'Brightside Audio', 'Fable Fonts', 'hyre']
// Fictional quotes from the demo creators — each paragraph is [before, bold, after]
const STORIES = [
  [[['CreativeHub Pro has been great. I have noticed I am getting ', 'more serious freelance inquiries', ' since signing up for Pro.'], ['For me the best feature is the no fees on payments: that is a really big deal. Other marketplaces take a big cut, so that was my main reason for going pro.', '', '']], 'mira-solberg'],
  [[['I have used CreativeHub since the early days and seen so many features come and go, and Pro is ', 'a giant leap for the platform', '.']], 'diego-alvarez'],
  [[['CreativeHub has been ', 'my main source of clients this year', '. I love Pro, especially the analytics — it’s great for tweaking my portfolio and tags.']], 'amara-okafor'],
  [[['I upgraded for 0% platform fees, and since then ', 'selling assets has become a real income', ' for me.']], 'zoe-chen'],
  [[['Profile sections let me separate packaging from branding work — ', 'clients find what they need faster', '.']], 'ravi-mehta'],
  [[['Search terms in the stats told me what people look for. I renamed two projects and ', 'views went up the same week', '.']], 'yuki-tanaka'],
]
const BASE = ['Publish projects to showcase your work', 'Discover and save inspiration', 'Offer freelance services', 'Send client proposals', 'Sell assets', 'Message others and connect with the community', 'Access to our full-time job board']
const FREE = [...BASE, 'Transact on CreativeHub with 15-30% platform fees', 'See basic stats on your projects']
const PRO = [...BASE, '0% platform fees on all transactions', 'Advanced analytics on your profile and projects', 'See your top traffic sources and search terms', 'Mark yourself as being available for work', 'Exclusive recommended freelance jobs', 'Promote your work to targeted audiences (Boost)', 'Password protected projects and link-only projects', 'Automatic project scheduling', 'Search by image', 'Profile personalization options including dark theme, customizable button, and sections', 'Pricing guidance for freelance work', 'CreativeHub Sites portfolio websites (includes up to 5 websites, demo)', 'Pro badge', 'Understand your followers\' interests']

export default function Pro() {
  const { active, cancel } = useTrial()
  const [offers, setOffers] = useState(false)
  const storyRef = useRef(null)
  const users = useAppSelector(selectAllUsers)
  const byUsername = useMemo(() => Object.fromEntries(users.map((u) => [u.username, u])), [users])

  return (
    <div className="bg-white font-wide dark:bg-neutral-950">
      {/* Hero */}
      <section className="-mt-[55px] flex min-h-[560px] flex-col items-center justify-center px-6 pb-10 pt-[110px] text-center text-white sm:min-h-[646px] sm:pb-[35px] sm:pt-[55px]" style={{ background: 'radial-gradient(60% 55% at 15% 105%, #0aa2ff 0%, transparent 60%), radial-gradient(55% 60% at 45% 110%, #2a2bff 0%, transparent 60%), radial-gradient(45% 60% at 95% 100%, #ff5a1f 0%, transparent 62%), radial-gradient(35% 45% at 75% 100%, #ff2d6f 0%, transparent 60%), #000' }}>
        <h1 className="max-w-[1000px] text-[42px] font-semibold leading-[1] tracking-[-2.1px] sm:text-[70px] sm:leading-[68px]">Accelerate Your Creative Career with CreativeHub Pro</h1>
        <p className="mt-6 max-w-[750px] text-[18px] leading-[28px] tracking-[-0.66px] sm:text-[22px] sm:leading-[32px]">Take your career further with tools designed to showcase your creativity, reach more people, and earn more—all in one place.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <TrialButton variant="light" />
          {active ? <button onClick={cancel} className="inline-flex h-10 items-center rounded-full border border-white/50 px-7 font-sans text-[16px] font-semibold hover:bg-white/10">Cancel trial</button>
            : <button onClick={() => scrollTo('plans')} className="inline-flex h-10 items-center rounded-full border border-white/50 px-7 font-sans text-[16px] font-semibold hover:bg-white/10">Compare Plans</button>}
        </div>
        <p className="mt-5 flex items-center gap-2 font-sans text-xs text-white/60">No payment details are ever requested <DemoBadge /></p>
      </section>

      {/* Why upgrade */}
      <section className="bg-[linear-gradient(0deg,rgba(245,248,255,0)_0%,#F5F8FF_100%)] px-4 py-20 text-center sm:px-7 sm:py-[112px] dark:bg-none">
        <h2 className="pb-[9px] text-[42px] font-semibold leading-[1] tracking-[-1.8px] sm:text-[60px] sm:leading-[60px]">Why upgrade to Pro?</h2>
        <div className="mx-auto mt-10 grid max-w-[1210px] gap-7 md:grid-cols-3">
          {SECTIONS.map(({ id, theme, Icon }, i) => (
            <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollTo(id) }} className={`group flex min-h-[315px] flex-col items-center rounded-[20px] border bg-white px-7 py-10 transition-transform hover:-translate-y-0.5 dark:bg-neutral-900 ${THEMES[theme].border} ${THEMES[theme].shadow}`}>
              <IconTile theme={theme}><Icon /></IconTile>
              <h3 className="mt-5 text-[20px] font-semibold leading-[26px] text-ink dark:text-white">{['Expand Your Reach', 'Grow Your Earnings', 'Stand Out from the Crowd'][i]}</h3>
              <p className="mt-2 max-w-[330px] text-[16px] leading-6 tracking-[-0.38px] text-ink dark:text-neutral-200">{['Reach more clients and collaborators and get your work seen by the right people at the right time.', 'Get exclusive access to premium freelance jobs from top clients—with no platform fees.', 'Showcase your unique brand with customizations that match who you are as a creative.'][i]}</p>
              <span className={`mt-4 inline-flex items-center gap-1 text-[16px] ${THEMES[theme].text} group-hover:underline`}>Learn More <ChevronDown size={16} /></span>
            </a>
          ))}
        </div>
        <div className="mt-[60px] flex flex-wrap justify-center gap-[10px]"><TrialButton /><button onClick={() => scrollTo('plans')} className={outlineBtn}>Compare Plans</button></div>
      </section>

      {/* Themed sections */}
      {SECTIONS.map(({ id, theme, Icon, eyebrow, title, rows, stat }) => (
        <section key={id} id={id} className={`scroll-mt-16 px-4 pb-20 pt-16 sm:px-7 sm:pb-[112px] sm:pt-[120px] ${THEMES[theme].bg}`}>
          <div className="text-center">
            <span className="inline-flex"><IconTile theme={theme}><Icon /></IconTile></span>
            <p className={`mt-6 text-[20px] font-semibold leading-[30px] tracking-[-0.4px] ${THEMES[theme].text}`}>{eyebrow}</p>
            <h2 className="mx-auto mt-4 max-w-[1090px] text-[40px] font-semibold leading-[1] tracking-[-1.8px] sm:text-[60px] sm:leading-[60px]">{title}</h2>
            <div className="mt-9"><TrialButton /></div>
          </div>
          <div className="mx-auto mt-16 max-w-[1090px] space-y-8">
            {rows.map(([t, d, kind]) => <FeatureRow key={t} title={t} text={d} kind={kind} />)}
            {stat && <StatBand big={stat[0]} text={stat[1]} strong={stat[2]} />}
          </div>
        </section>
      ))}

      {/* Perks */}
      <section className="bg-[#FAFBFF] px-4 py-20 text-center sm:px-7 dark:bg-neutral-950">
        <p className="text-[20px] font-semibold text-brand">More Membership Perks</p>
        <h2 className="mx-auto mt-4 max-w-[800px] text-[40px] font-semibold leading-[1] tracking-[-1.8px] sm:text-[60px] sm:leading-[60px]">Get even more with CreativeHub Pro</h2>
        <p className="mx-auto mt-6 max-w-[640px] text-[18px] leading-[28px]">Unlock exclusive demo offers from partner studios to learn new skills, upgrade your setup and boost your productivity.</p>
        <ul className="mx-auto mt-12 grid max-w-[1050px] grid-cols-2 items-center gap-x-10 gap-y-8 sm:grid-cols-5">
          {PARTNERS.map((p, i) => <li key={p} className={`text-[22px] tracking-tight text-[#2C2C2C] dark:text-neutral-200 ${['font-black', 'font-semibold', 'italic font-serif', 'font-black tracking-[0.12em]', 'font-medium lowercase', 'font-serif', 'font-extrabold tracking-[0.2em]', 'font-bold', 'italic', 'font-black lowercase'][i]}`}>{p}</li>)}
        </ul>
        {offers && (
          <ul className="mx-auto mt-10 max-w-[720px] space-y-2 text-left font-sans text-[15px]">
            {PARTNERS.slice(0, 5).map((p, i) => <li key={p} className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900"><span><b>{p}</b> — {['3 months of 2 TB storage', '20% off hardware', 'Free month of courses', '30% off colour guides', '6 months premium'][i]}</span><span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-bold text-brand">{active ? 'Available' : 'Pro only'}</span></li>)}
            <li className="text-center text-[12px] text-[#707070]">Offers are fictional examples for this demo.</li>
          </ul>
        )}
        <div className="mt-12 flex flex-wrap justify-center gap-3"><TrialButton /><button onClick={() => setOffers((v) => !v)} aria-expanded={offers} className={outlineBtn}>{offers ? 'Hide Offers' : 'Exclusive Offers'}</button></div>
      </section>

      {/* Success stories */}
      <section className="px-4 py-20 sm:px-7">
        <p className="px-[7px] text-[20px] font-semibold text-brand">Success Stories</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[860px] px-[7px]">
            <h2 className="text-[40px] font-semibold leading-[1] tracking-[-1.8px] sm:text-[60px] sm:leading-[60px]">Creators like you are thriving with CreativeHub Pro</h2>
            <p className="mt-5 max-w-[640px] text-[20px] leading-[27px]">Read more about how creatives in our demo community use CreativeHub Pro to grow their careers on <Link to="/info/blog" className="underline">our blog</Link>.</p>
          </div>
          <div className="flex gap-1">
            <button onClick={() => storyRef.current?.scrollBy({ left: -700, behavior: 'smooth' })} aria-label="Previous stories" className="icon-btn"><ChevronLeft size={18} /></button>
            <button onClick={() => storyRef.current?.scrollBy({ left: 700, behavior: 'smooth' })} aria-label="Next stories" className="icon-btn"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div ref={storyRef} className="scrollbar-none mt-10 flex snap-x gap-5 overflow-x-auto px-[7px] pb-2">
          {STORIES.map(([paras, username]) => {
            const u = byUsername[username]
            return (
              <figure key={username} className="flex min-h-[340px] w-[300px] shrink-0 snap-start flex-col justify-between rounded-[20px] border border-[#E0EAFF] bg-white p-8 sm:min-h-[410px] sm:w-[410px] sm:p-10 dark:border-neutral-800 dark:bg-neutral-900">
                <blockquote className="space-y-[26px] font-wide text-[16px] leading-[24px] sm:text-[18px] sm:leading-[26px]">
                  {paras.map(([a, bold, c], i) => <p key={i}>{a}{bold && <b className="font-bold">{bold}</b>}{c}</p>)}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3"><Img src={u.avatar} seed={u.name} alt="" className="h-10 w-10 rounded-full object-cover" /><Link to={`/profile/${u.username}`} className="text-[15px] font-semibold text-[#001919] hover:underline dark:text-white">{u.name}</Link></figcaption>
              </figure>
            )
          })}
        </div>
        <p className="mt-4 px-[7px] font-sans text-[12px] text-[#707070]">Quotes are illustrative, written for CreativeHub’s demo creators.</p>
      </section>

      {/* Plans */}
      <section id="plans" className="scroll-mt-16 bg-[#FAFBFF] px-4 py-[75px] sm:px-10 dark:bg-neutral-950">
        <h2 className="text-center text-[40px] font-semibold leading-[1] tracking-[-1.8px] sm:text-[60px] sm:leading-[60px]">Start your 7 day free trial today</h2>
        <p className="mt-5 text-center font-sans text-[18px]">Take your creative career to the next level by upgrading to CreativeHub Pro.</p>
        <div className="mx-auto mt-12 grid max-w-[992px] items-start gap-10 font-sans md:grid-cols-2">
          {[['CreativeHub', false, 'Foundational tools to showcase your work and find creative opportunities.', 'Free', FREE], ['CreativeHub', true, 'High performance tools designed to help you stand out and earn more.', 'US$ 9.99/mo', PRO]].map(([name, pro, desc, price, list]) => (
            <div key={String(pro)} className={`rounded-[20px] bg-white p-[30px] dark:bg-neutral-900 ${pro ? 'border-2 border-brand' : 'border border-[#DEE8FF] dark:border-neutral-800'}`}>
              <h3 className="flex items-center gap-2 pb-4 pt-[10px] font-wide text-[22px] font-semibold">{name} {pro && <span className="rounded-[6px] bg-brand px-2 py-0.5 text-[13px] font-bold text-white">PRO</span>}</h3>
              <p className="mt-3 text-[16px] leading-[21px]">{desc}</p>
              {pro ? (
                <p className="mt-10 font-wide text-[22px] font-bold"><span className="align-top text-[14px]">US$</span>9.99/mo <span className="ml-1 align-middle font-sans text-[11px] font-normal text-[#707070]">demo price · no payment taken</span></p>
              ) : <p className="mt-8 pt-5 font-wide text-[35px] font-semibold">{price}</p>}
              <ul className="mt-5">{list.map((f) => <li key={f} className="flex items-center gap-3 py-[7px] pl-[7px] text-[16px] leading-[21px]"><Check size={18} className="shrink-0 text-[#028901]" /> {f}</li>)}</ul>
              {pro && <div className="mt-6"><TrialButton variant="blue" label="Start your free trial" /></div>}
            </div>
          ))}
        </div>
      </section>
      <ProUpsell />
    </div>
  )
}
