import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useSearchParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ClipboardList, FolderClosed, FolderCheck, Info, Link2, Mail, PlusCircle, Search, SlidersHorizontal, X, Clock, Repeat2, MapPin, BriefcaseBusiness } from 'lucide-react'
import Img from '../components/common/Img'
import { selectAllUsers } from '../features/users/usersSlice'
import { toggleSaveCreative } from '../features/hiring/hiringSlice'
import { openModal, pushToast } from '../features/ui/uiSlice'
import useAuthGate from '../hooks/useAuthGate'
import {
  ALL_CATEGORIES, CATEGORY_GROUPS, CREATIVE_TYPE_CATEGORY, POPULAR_CATEGORIES, POPULAR_TOOLS, SEO_LINKS,
  catSlug, categoryBySlug, categoryImage, serviceCategories,
} from '../data/hireBrowse'
import { selectFreelancerCountries, selectFreelancerProfiles, selectJobsCompletedByUser, selectServiceCards } from '../features/hiring/hireSelectors'

// Hire › Browse Freelancers — measured from behance.net/hire/browse at 1280px:
// 69px hire sub-nav with 36px pills; 280px sticky filter column (24px gutter) with an 8px-radius bordered
// scroll box; 16px/600 list title; 38px search + sort pills; 44px image category chips (8px radius);
// 887px freelancer cards (8px radius, #E8E8E8 border) with 70px avatar, 150×117 work strip;
// #F5F8FF footer with three link columns and two 20px-radius CTA cards.
const PAGE = 10
const SORTS = [['recommended', 'Recommended'], ['jobs', 'Most Jobs Completed'], ['newest', 'Newest Members']]
const SERVICE_SORTS = [['recommended', 'Recommended'], ['price', 'Lowest Price'], ['jobs', 'Most Reviewed'], ['newest', 'Newest']]

const subPill = (active) =>
  `inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-[24px] px-5 text-[14px] font-semibold ${active ? 'bg-brand-soft text-brand dark:bg-brand/15' : 'text-ink hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800'}`

export function HireSubNav({ active = 'find' }) {
  return (
    <div className="border-b border-line bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <nav aria-label="Hiring" className="scrollbar-none mx-auto flex h-[69px] max-w-full items-center gap-1 overflow-x-auto px-4 sm:justify-center">
        <NavLink to="/dashboard?tab=hiring" className={subPill(active === 'dashboard')}><ClipboardList size={17} /> Dashboard</NavLink>
        <NavLink to="/hire/browse" className={subPill(active === 'find')}><Search size={17} /> Find Creatives</NavLink>
        <NavLink to="/hire" end className={subPill(active === 'info')}><Info size={17} /> Hiring on CreativeHub</NavLink>
        <span className="mx-2 h-9 w-px shrink-0 bg-line dark:bg-neutral-700" aria-hidden />
        <NavLink to="/hire/jobs" className={subPill(false)}><PlusCircle size={17} /> New Job</NavLink>
      </nav>
    </div>
  )
}

function Radio({ checked, onChange, label, name }) {
  return (
    <label className="flex cursor-pointer items-center gap-[9px] py-[4px] text-[13px] text-ink dark:text-neutral-200">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only peer" />
      <span className={`flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full border ${checked ? 'border-brand' : 'border-[#8E8E8E]'} peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40`}>
        {checked && <span className="h-[9px] w-[9px] rounded-full bg-brand" />}
      </span>
      {label}
    </label>
  )
}

function Section({ title, open, onToggle, children, last }) {
  return (
    <div className={`px-[14px] py-4 ${last ? '' : 'border-b border-line dark:border-neutral-800'}`}>
      <button onClick={onToggle} aria-expanded={open} className="flex w-full items-center justify-between text-[13px] font-semibold text-ink dark:text-white">
        {title} {open ? <ChevronUp size={16} className="text-brand" /> : <ChevronDown size={16} className="text-brand" />}
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  )
}

function Filters({ mode, setParam, params, countries, onClose }) {
  const category = params.get('category') || ''
  const country = params.get('country') || ''
  const city = params.get('city') || ''
  const tools = (params.get('tools') || '').split(',').filter(Boolean)
  const [open, setOpen] = useState({ cat: true, info: true, price: true, loc: !!(country || city), tools: tools.length > 0 })
  const [allCats, setAllCats] = useState(category && !POPULAR_CATEGORIES.some((c) => c.slug === category))
  const [toolQ, setToolQ] = useState('')
  const [cityDraft, setCityDraft] = useState(city)
  useEffect(() => setCityDraft(city), [city])
  const toolList = POPULAR_TOOLS.filter((t) => t.toLowerCase().includes(toolQ.toLowerCase()))
  const toggleTool = (t) => setParam('tools', (tools.includes(t) ? tools.filter((x) => x !== t) : [...tools, t]).join(','))
  const pill = (on) => `flex h-[34px] w-full items-center justify-center rounded-full border text-[14px] font-semibold ${on ? 'border-brand bg-brand-soft text-brand dark:bg-brand/15' : 'border-line bg-white text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white'}`

  return (
    <div className="flex h-full flex-col overflow-y-auto rounded-lg border border-line bg-white dark:border-neutral-800 dark:bg-neutral-900">
      {onClose && (
        <div className="flex items-center justify-between border-b border-line px-[14px] py-3 dark:border-neutral-800">
          <span className="text-[15px] font-semibold">Filters</span>
          <button onClick={onClose} className="icon-btn" aria-label="Close filters"><X size={18} /></button>
        </div>
      )}
      <div className="border-b border-line px-[14px] py-4 dark:border-neutral-800">
        <p className="text-[13px] font-semibold">Availability</p>
        <div className="mt-3 space-y-[10px]" role="radiogroup" aria-label="Availability">
          <Link role="radio" aria-checked={mode !== 'services'} to="/hire/browse" onClick={onClose} className={pill(mode !== 'services')}>Freelancers</Link>
          <Link role="radio" aria-checked={mode === 'services'} to="/hire/services" onClick={onClose} className={pill(mode === 'services')}>Services</Link>
        </div>
      </div>

      {mode === 'services' && (
        <>
          <Section title="Creator Info" open={open.info} onToggle={() => setOpen((o) => ({ ...o, info: !o.info }))}>
            {[['pay', 'Pay on CreativeHub'], ['quick', 'Responds Quickly']].map(([k, label]) => (
              <label key={k} className="flex cursor-pointer items-center gap-[10px] py-[5px] text-[14px]">
                <input type="checkbox" checked={params.get(k) === '1'} onChange={(e) => setParam(k, e.target.checked ? '1' : '')} className="h-[15px] w-[15px] accent-[#0057FF]" /> {label}
              </label>
            ))}
          </Section>
          <Section title="Price" open={open.price} onToggle={() => setOpen((o) => ({ ...o, price: !o.price }))}>
            <div className="grid grid-cols-2 gap-2">
              {[['min', 'Minimum'], ['max', 'Maximum']].map(([k, label]) => (
                <label key={k} className="relative block rounded-md border border-line px-2 pb-1 pt-3 dark:border-neutral-700">
                  <span className="absolute -top-2 left-2 bg-white px-1 text-[11px] font-semibold text-[#707070] dark:bg-neutral-900">{label}</span>
                  <span className="flex items-center gap-1 text-[14px]">$<PriceInput id={`hb-${k}`} value={params.get(k) || ''} onCommit={(v) => setParam(k, v)} /></span>
                </label>
              ))}
            </div>
          </Section>
        </>
      )}

      <Section title={mode === 'services' ? 'Category' : 'Categories'} open={open.cat} onToggle={() => setOpen((o) => ({ ...o, cat: !o.cat }))}>
        <Radio name="hire-cat" checked={!category} onChange={() => setParam('category', '')} label="All" />
        {!allCats ? (
          <fieldset className="mt-3">
            <legend className="mb-1 text-[10px] font-bold uppercase leading-5 tracking-wide text-[#707070]">{mode === 'services' ? 'Popular services' : 'Popular'}</legend>
            {POPULAR_CATEGORIES.map((c) => <Radio key={c.slug} name="hire-cat" checked={category === c.slug} onChange={() => setParam('category', c.slug)} label={c.name} />)}
          </fieldset>
        ) : (
          CATEGORY_GROUPS.map((g) => (
            <fieldset key={g.label} className="mt-3">
              <legend className="mb-1 text-[10px] font-bold uppercase leading-5 tracking-wide text-[#707070]">{g.label}</legend>
              {g.items.map((c) => <Radio key={`${g.label}-${c.slug}`} name="hire-cat" checked={category === c.slug} onChange={() => setParam('category', c.slug)} label={c.name} />)}
            </fieldset>
          ))
        )}
        <button onClick={() => setAllCats((v) => !v)} className="ml-[10px] mt-3 text-[14px] font-medium text-brand hover:underline">{allCats ? 'View Popular Categories' : 'View All Categories'}</button>
      </Section>

      {mode !== 'services' && (<>
      <Section title="Location" open={open.loc} onToggle={() => setOpen((o) => ({ ...o, loc: !o.loc }))}>
        <label htmlFor="hb-country" className="mb-1 block text-[12px] font-semibold text-[#707070]">Country/Region</label>
        <select id="hb-country" value={country} onChange={(e) => setParam('country', e.target.value)} className="input h-9 text-[13px]">
          <option value="">Any country</option>
          {countries.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label htmlFor="hb-city" className="mb-1 mt-3 block text-[12px] font-semibold text-[#707070]">City</label>
        <form onSubmit={(e) => { e.preventDefault(); setParam('city', cityDraft.trim()) }}>
          <input id="hb-city" value={cityDraft} onChange={(e) => setCityDraft(e.target.value)} onBlur={() => cityDraft.trim() !== city && setParam('city', cityDraft.trim())} placeholder="Enter a city" className="input h-9 text-[13px]" />
        </form>
      </Section>

      <Section title="Tools" open={open.tools} onToggle={() => setOpen((o) => ({ ...o, tools: !o.tools }))} last>
        <label htmlFor="hb-tool" className="text-[10px] font-bold uppercase tracking-wide text-[#707070]">Search tools</label>
        <input id="hb-tool" value={toolQ} onChange={(e) => setToolQ(e.target.value)} placeholder="Photoshop, Figma…" className="input mt-1 h-9 text-[13px]" />
        <p className="mb-1 mt-3 text-[10px] font-bold uppercase tracking-wide text-[#707070]">Popular tools</p>
        {toolList.length === 0 && <p className="py-1 text-[13px] text-[#707070]">No tools match “{toolQ}”.</p>}
        {toolList.map((t) => (
          <label key={t} className="flex cursor-pointer items-center gap-[9px] py-[4px] text-[13px]">
            <input type="checkbox" checked={tools.includes(t)} onChange={() => toggleTool(t)} className="h-[14px] w-[14px] accent-[#0057FF]" /> {t}
          </label>
        ))}
      </Section>
      </>)}
    </div>
  )
}

function PriceInput({ id, value, onCommit }) {
  const [v, setV] = useState(value)
  useEffect(() => setV(value), [value])
  const commit = () => v !== value && onCommit(v && Number(v) >= 0 ? String(Math.round(Number(v))) : '')
  return <input id={id} type="number" min="0" inputMode="numeric" placeholder="Any" value={v} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} className="w-full min-w-0 bg-transparent outline-none" aria-label={id.endsWith('min') ? 'Minimum price' : 'Maximum price'} />
}

function WorkStrip({ items, name }) {
  const ref = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const update = () => {
    const el = ref.current
    if (el) setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 })
  }
  useEffect(update, [items])
  const go = (d) => ref.current?.scrollBy({ left: d * 316, behavior: 'smooth' })
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between pr-[21px]">
        <span className="text-[14px] font-semibold">Work</span>
        <div className="flex gap-1">
          <button onClick={() => go(-1)} disabled={edge.start} aria-label={`Previous work by ${name}`} className="flex h-7 w-7 items-center justify-center rounded-full text-ink hover:bg-neutral-100 disabled:opacity-30 dark:text-white dark:hover:bg-neutral-800"><ChevronLeft size={16} /></button>
          <button onClick={() => go(1)} disabled={edge.end} aria-label={`More work by ${name}`} className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink shadow-sm hover:bg-neutral-100 disabled:opacity-30 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-800"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div ref={ref} onScroll={update} className="scrollbar-none mt-3 flex gap-2 overflow-x-auto pr-[21px]">
        {items.map((w, i) => {
          const img = <Img src={w.src} seed={`${name}-${i}`} alt={w.title} className={`h-[117px] w-[150px] shrink-0 object-cover ${i === 0 ? 'rounded-l-[5px]' : ''} ${i === items.length - 1 ? 'rounded-r-[5px]' : ''}`} />
          return w.slug ? <Link key={i} to={`/project/${w.slug}`} className="shrink-0 hover:opacity-90">{img}</Link> : <span key={i} className="shrink-0">{img}</span>
        })}
      </div>
    </div>
  )
}

function FreelancerCard({ f, user }) {
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const saved = useAppSelector((s) => !!s.auth.user && (s.hiring.savedCreatives || []).includes(user.id))
  const [allTools, setAllTools] = useState(false)
  const tools = allTools ? f.tools : f.tools.slice(0, 5)
  const copy = () => {
    const url = `${window.location.origin}/profile/${user.username}`
    try { navigator.clipboard?.writeText(url) } catch { /* clipboard may be unavailable */ }
    dispatch(pushToast({ message: 'Profile link copied' }))
  }
  return (
    <article className="relative rounded-lg border border-line bg-white pb-[25px] pt-5 dark:border-neutral-800 dark:bg-neutral-900" aria-label={user.name}>
      <div className="flex gap-[14px] pl-[21px] sm:gap-[14px]">
        <Link to={`/profile/${user.username}`} className="shrink-0"><Img src={user.avatar} seed={user.name} alt={user.name} className="h-[56px] w-[56px] rounded-full object-cover sm:h-[70px] sm:w-[70px]" /></Link>
        <div className="min-w-0 flex-1 pl-0 sm:pl-[14px]">
          <div className="flex flex-col gap-3 pr-[21px] md:flex-row md:items-start md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/profile/${user.username}`} className="text-[18px] font-semibold leading-[23px] text-black hover:underline dark:text-white">{user.name}</Link>
                {user.pro && <span className="inline-flex h-[18px] items-center rounded-[6px] bg-brand px-[6px] font-wide text-[9px] font-bold tracking-wide text-white">PRO</span>}
                <button onClick={copy} aria-label={`Copy link to ${user.name}'s profile`} className="text-[#707070] hover:text-ink dark:hover:text-white"><Link2 size={15} /></button>
              </div>
              <p className="mt-2 text-[14px] leading-[14px]">{f.role}</p>
              <p className="mt-[6px] text-[13px] leading-[13px] text-[#707070]">{user.location}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button onClick={gate(() => dispatch(openModal({ type: 'hire', props: { userId: user.id } })), 'Sign in to contact creatives')} className="inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-full bg-brand px-5 text-[14px] font-semibold text-white hover:bg-brand-dark"><Mail size={16} /> Send Inquiry</button>
              <button onClick={gate(() => { dispatch(toggleSaveCreative(user.id)); dispatch(pushToast({ message: saved ? `Removed ${user.name} from saved creatives` : `Saved ${user.name}` })) }, 'Sign in to save creatives')}
                aria-pressed={saved} className={`inline-flex h-8 items-center gap-2 rounded-full border px-5 text-[14px] font-semibold ${saved ? 'border-brand bg-brand-soft text-brand' : 'border-line bg-white text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white'}`}>
                {saved ? <FolderCheck size={16} /> : <FolderClosed size={16} />} {saved ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>

          <div className="pr-[21px]">
            <p className="mt-[22px] text-[14px] font-semibold">Experience</p>
            <ul className="mt-2 space-y-[2px] text-[14px] leading-[19px]">
              {f.experience.map(([t, d]) => <li key={t}>{t}{d && <span className="text-[#707070]"> ({d})</span>}</li>)}
            </ul>
            {f.education && (
              <>
                <p className="mt-4 text-[14px] font-semibold">Education</p>
                <p className="mt-2 text-[14px] leading-[19px]">{f.education[0]} <span className="text-[#707070]">({f.education[1]})</span></p>
              </>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {tools.map((t) => <span key={t} className="inline-flex h-8 items-center rounded-lg border border-line px-[10px] text-[13px] font-semibold dark:border-neutral-700">{t}</span>)}
              {f.tools.length > 5 && (
                <button onClick={() => setAllTools((v) => !v)} aria-label={allTools ? 'Show fewer tools' : `Show ${f.tools.length - 5} more tools`} className="inline-flex h-8 items-center rounded-lg border border-line px-[10px] text-[12px] font-semibold text-[#707070] hover:text-ink dark:border-neutral-700">
                  {allTools ? 'Less' : `+${f.tools.length - 5}`}
                </button>
              )}
            </div>
          </div>
          <WorkStrip items={f.work} name={user.name} />
          <div className="mt-5 flex flex-wrap items-center gap-2 pr-[21px] text-[14px] font-semibold">
            <span className="inline-flex h-[22px] items-center rounded-lg bg-brand px-2 text-[11px] font-semibold text-white">{f.jobsCompleted}</span>
            Freelance Jobs completed on CreativeHub <span aria-hidden>–</span>
            <Link to={`/profile/${user.username}`} className="inline-flex items-center gap-0.5 font-medium text-brand hover:underline">Read Reviews <ChevronRight size={15} /></Link>
          </div>
        </div>
      </div>
    </article>
  )
}

function ServiceCard({ s, owner, jobs }) {
  return (
    <article className="flex flex-col rounded-[6px] border border-line bg-white px-[5px] pt-[5px] dark:border-neutral-800 dark:bg-neutral-900" aria-label={s.title}>
      <Link to={`/services/${s.id}`} className="grid grid-cols-3 gap-[2px] overflow-hidden rounded-t-[4px]" tabIndex={-1} aria-hidden>
        {s.images.map((src, i) => <Img key={i} src={src} seed={`${s.title}-${i}`} alt="" className="aspect-[139/100] w-full object-cover" />)}
      </Link>
      <div className="flex flex-1 flex-col px-[26px] pb-6 pt-5">
        <Link to={`/services/${s.id}`} className="text-[18px] font-semibold leading-[22px] hover:underline">{s.title}</Link>
        <p className="mt-[5px] text-[15px] leading-[19.5px] text-brand">From <span className="align-[1px] text-[10px] font-semibold">US$</span><span className="font-semibold">{s.price.toLocaleString()}</span></p>
        <p className="mt-[14px] line-clamp-2 text-[14px] leading-[21px]">{s.summary}</p>
        <ul className="mt-[14px] space-y-[6px] text-[13px] leading-[17px]">
          <li className="flex items-center gap-2"><Clock size={15} className="text-brand" /> {s.delivery}</li>
          <li className="flex items-center gap-2"><Repeat2 size={15} className="text-brand" /> {s.concepts} concept{s.concepts > 1 ? 's' : ''}, {s.revisions} revisions</li>
        </ul>
        {owner && (
          <div className="mt-auto flex items-center gap-3 pt-5">
            <Link to={`/profile/${owner.username}`} className="shrink-0"><Img src={owner.avatar} seed={owner.name} alt={owner.name} className="h-10 w-10 rounded-full object-cover" /></Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Link to={`/profile/${owner.username}`} className="text-[14px] font-semibold hover:underline">{owner.name}</Link>
                {owner.pro && <span className="inline-flex h-[18px] items-center rounded-[6px] bg-brand px-[6px] font-wide text-[9px] font-bold tracking-wide text-white">PRO</span>}
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-brand" title="Freelance jobs completed"><BriefcaseBusiness size={14} /> {jobs}</span>
              </div>
              <p className="mt-[3px] flex flex-wrap items-center gap-1 text-[12px] text-[#707070]">
                <MapPin size={11} className="text-[#909090]" /> {owner.location}
                {s.respondsQuickly && <><span aria-hidden>•</span><span className="text-[#028901]">Responds quickly</span></>}
              </p>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

function CategoryChips({ category, onPick }) {
  const ref = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const update = () => {
    const el = ref.current
    if (el) setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 })
  }
  useEffect(() => {
    update()
    const el = ref.current?.querySelector('[aria-pressed="true"]')
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [category])
  const go = (d) => ref.current?.scrollBy({ left: d * 600, behavior: 'smooth' })
  const chip = (active) => `relative flex h-11 shrink-0 items-center overflow-hidden rounded-lg px-8 text-[15px] font-semibold text-white ${active ? 'bg-brand' : 'bg-[#909090] hover:brightness-110'}`
  return (
    <div className="relative">
      <div ref={ref} onScroll={update} className="scrollbar-none flex gap-[10px] overflow-x-auto">
        <button aria-pressed={!category} onClick={() => onPick('')} className={chip(!category)}>All</button>
        {ALL_CATEGORIES.map((c) => (
          <button key={c.slug} aria-pressed={category === c.slug} onClick={() => onPick(c.slug)} className={chip(category === c.slug)}>
            {category !== c.slug && (
              <>
                <Img src={categoryImage(c.slug)} seed={c.slug} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-0 bg-black/55" />
              </>
            )}
            <span className="relative whitespace-nowrap">{c.name}</span>
          </button>
        ))}
      </div>
      {!edge.start && (
        <>
          <span className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white dark:from-neutral-950" />
          <button onClick={() => go(-1)} aria-label="Previous categories" className="absolute left-0 top-1/2 flex h-[35px] w-[35px] -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_0_8px_rgba(0,0,0,.25)] dark:bg-neutral-800"><ChevronLeft size={20} /></button>
        </>
      )}
      {!edge.end && (
        <>
          <span className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white dark:from-neutral-950" />
          <button onClick={() => go(1)} aria-label="Next categories" className="absolute right-0 top-1/2 flex h-[35px] w-[35px] -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_0_8px_rgba(0,0,0,.25)] dark:bg-neutral-800"><ChevronRight size={20} /></button>
        </>
      )}
    </div>
  )
}

export function HireFooter({ dark = false }) {
  const col = 'font-wide'
  const linkCls = `block text-[16px] leading-5 hover:underline ${dark ? 'text-white' : 'text-ink dark:text-neutral-200'}`
  return (
    <footer aria-label="Hiring links" className={`px-6 py-16 sm:px-[50px] sm:py-[82px] ${dark ? 'bg-[#191919] text-white' : 'bg-brand-soft dark:bg-neutral-900'}`}>
      <div className="grid gap-10 md:grid-cols-3 md:gap-[165px]">
        <div className={col}>
          <h3 className="max-w-[300px] text-[20px] font-semibold leading-[25px]">Browse more designers available for hire</h3>
          <ul className="mt-6 space-y-3">
            {SEO_LINKS.creatives.map((t) => <li key={t}><Link to={`/hire/browse?category=${CREATIVE_TYPE_CATEGORY[t]}`} className={linkCls}>{t}</Link></li>)}
          </ul>
        </div>
        <div className={col}>
          <h3 className="max-w-[300px] text-[20px] font-semibold leading-[25px]">Browse top creative services</h3>
          <ul className="mt-6 space-y-3">
            {SEO_LINKS.services.map((t) => <li key={t}><Link to={`/hire/services?category=${t === 'Mentorship' ? 'mentorship-and-career-advice' : catSlug(t)}`} className={linkCls}>{t}</Link></li>)}
          </ul>
        </div>
        <div className={col}>
          <h3 className="max-w-[300px] text-[20px] font-semibold leading-[25px]">Hiring Freelancers on CreativeHub</h3>
          <ul className="mt-6 space-y-3">
            <li><Link to="/hire" className={linkCls}>How to Hire Freelance Artists on CreativeHub</Link></li>
            <li><Link to="/hire/services" className={linkCls}>New Way To Hire Freelancers on CreativeHub: Book a Service</Link></li>
            <li><Link to="/hire/jobs" className={linkCls}>Hire Creative Talent for your Next Freelance Job from CreativeHub</Link></li>
            <li><Link to="/info/help" className={linkCls}>Help Center: Hiring on CreativeHub</Link></li>
          </ul>
        </div>
      </div>
      <div className="mt-20 grid gap-[30px] md:grid-cols-2">
        {[
          ['Looking for more designers to hire? Search all available full-time and freelance designers now', 'Start searching now', '/search?type=people'],
          ['Hiring? We’ll help you find a freelancer: get matched with hand-picked recommendations.', 'Contact us now', '/info/contact'],
        ].map(([t, cta, to]) => (
          <div key={cta} className={`flex flex-col items-center justify-center rounded-[20px] border px-[35px] py-[50px] text-center font-wide md:min-h-[282px] ${dark ? 'border-white/10 bg-white/5' : 'border-line bg-white dark:border-neutral-800 dark:bg-neutral-950'}`}>
            <p className="max-w-[300px] text-[20px] font-semibold leading-[25px]">{t}</p>
            <Link to={to} className="mt-[30px] inline-flex h-10 items-center rounded-full bg-brand px-7 text-[16px] font-semibold text-white hover:bg-brand-dark">{cta}</Link>
          </div>
        ))}
      </div>
    </footer>
  )
}

export default function HireBrowse() {
  const [params, setParams] = useSearchParams()
  const users = useAppSelector(selectAllUsers)
  const byId = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users])
  const { pathname } = useLocation()
  const mode = pathname === '/hire/services' || params.get('mode') === 'services' ? 'services' : 'freelancers'
  const category = params.get('category') || ''
  const q = params.get('q') || ''
  const sort = params.get('sort') || 'recommended'
  const country = params.get('country') || ''
  const city = params.get('city') || ''
  const toolsParam = params.get('tools') || ''
  const tools = useMemo(() => toolsParam.split(',').filter(Boolean), [toolsParam])
  const pay = params.get('pay') === '1'
  const quick = params.get('quick') === '1'
  const min = Number(params.get('min') || 0)
  const max = Number(params.get('max') || 0)
  const [draft, setDraft] = useState(q)
  const [limit, setLimit] = useState(PAGE)
  const [drawer, setDrawer] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)
  useEffect(() => setDraft(q), [q])
  useEffect(() => setLimit(PAGE), [mode, category, q, sort, country, city, toolsParam, pay, quick, min, max])
  useEffect(() => {
    const cat = categoryBySlug(category)
    document.title = `${mode === 'services' ? 'Hire Creative Services' : 'Hire Freelance Designers'}${cat ? ` · ${cat.name}` : ''} :: CreativeHub`
  }, [mode, category])

  const setParam = (k, v) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }
  const reset = () => setParams({}, { replace: true })
  const countries = useAppSelector(selectFreelancerCountries)
  const profiles = useAppSelector(selectFreelancerProfiles)
  const serviceCards = useAppSelector(selectServiceCards)
  const jobsBy = useAppSelector(selectJobsCompletedByUser)

  const freelancers = useMemo(() => {
    const n = q.trim().toLowerCase()
    const out = profiles.filter((f) => {
      const u = byId[f.userId]
      if (!u) return false
      if (category && !f.categories.includes(category)) return false
      if (country && f.country !== country) return false
      if (city && !f.city.toLowerCase().includes(city.toLowerCase())) return false
      if (tools.length && !tools.some((t) => f.tools.some((x) => x.toLowerCase().includes(t.toLowerCase())))) return false
      if (n && ![u.name, f.role, u.location, u.bio, ...u.skills, ...f.tools].join(' ').toLowerCase().includes(n)) return false
      return true
    })
    if (sort === 'jobs') out.sort((a, b) => b.jobsCompleted - a.jobsCompleted)
    else if (sort === 'newest') out.sort((a, b) => b.joined - a.joined)
    else out.sort((a, b) => b.recommended - a.recommended)
    return out
  }, [profiles, byId, category, country, city, q, sort, tools])

  const services = useMemo(() => {
    const n = q.trim().toLowerCase()
    const out = serviceCards.filter((s) => {
      const owner = byId[s.ownerId]
      if (category && !serviceCategories(s).includes(category)) return false
      if (pay && !s.payOnPlatform) return false
      if (quick && !s.respondsQuickly) return false
      if (min && s.price < min) return false
      if (max && s.price > max) return false
      if (n && ![s.title, s.summary, owner?.name, s.field].join(' ').toLowerCase().includes(n)) return false
      return true
    })
    if (sort === 'jobs') out.sort((a, b) => b.reviews - a.reviews)
    else if (sort === 'newest') out.sort((a, b) => b.id.localeCompare(a.id, undefined, { numeric: true }))
    else if (sort === 'price') out.sort((a, b) => a.price - b.price)
    else out.sort((a, b) => b.order - a.order)
    return out
  }, [serviceCards, byId, category, q, sort, pay, quick, min, max])

  const list = mode === 'services' ? services : freelancers
  const activeFilters = mode === 'services'
    ? [category && categoryBySlug(category)?.name, pay && 'Pay on CreativeHub', quick && 'Responds quickly', min && `Min $${min}`, max && `Max $${max}`].filter(Boolean)
    : [category && categoryBySlug(category)?.name, country, city, ...tools].filter(Boolean)

  return (
    <div className="bg-white dark:bg-neutral-950">
      <HireSubNav active="find" />
      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-[328px] shrink-0 px-6 lg:block">
          <div className="sticky top-[71px] flex h-[calc(100vh-124px-33px)] flex-col pb-4 pt-[15px]">
            <Link to="/hire/jobs" className="flex h-8 shrink-0 items-center justify-center gap-2 rounded-full bg-brand text-[14px] font-semibold text-white hover:bg-brand-dark"><PlusCircle size={18} className="fill-white text-brand" /> New Job</Link>
            <div className="mt-6 min-h-0 flex-1">
              <Filters mode={mode} setParam={setParam} params={params} countries={countries} />
            </div>
          </div>
        </aside>

        {/* Main column */}
        <section className="min-w-0 flex-1" aria-label={mode === 'services' ? 'Available services' : 'Available freelancers'}>
          <div className="px-4 pt-[15px] sm:px-[25px]">
            <div className="flex flex-wrap items-center gap-3 py-[20px]">
              <h1 className="mr-auto text-[16px] font-semibold" data-count={list.length}>{mode === 'services' ? 'Creative Services' : 'Available Freelancers'}</h1>
              <p className="sr-only" role="status">{list.length} {mode === 'services' ? 'services' : 'freelancers'} found</p>
              <button onClick={() => setDrawer(true)} className="inline-flex h-[38px] items-center gap-2 rounded-full border border-line px-4 text-[14px] font-semibold lg:hidden"><SlidersHorizontal size={16} /> Filters{activeFilters.length ? ` (${activeFilters.length})` : ''}</button>
              <form role="search" onSubmit={(e) => { e.preventDefault(); setParam('q', draft.trim()) }} className="order-last flex h-[38px] w-full items-center gap-2 rounded-full bg-[#F5F5F5] px-4 dark:bg-neutral-800 sm:order-none sm:w-[300px]">
                <Search size={17} className="shrink-0 text-[#707070]" />
                <input type="search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search Creatives..." aria-label="Search creatives" className="h-full min-w-0 flex-1 bg-transparent text-[14px] font-semibold outline-none placeholder:text-[#707070]" />
                {draft && <button type="button" onClick={() => { setDraft(''); setParam('q', '') }} aria-label="Clear search" className="text-[#707070] hover:text-ink"><X size={15} /></button>}
              </form>
              <div className="relative">
                <span className="absolute -top-[9px] left-5 bg-white px-1 text-[12px] font-bold text-[#707070] dark:bg-neutral-950">Sort</span>
                <button onClick={() => setSortOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={sortOpen} className="flex h-[38px] min-w-[167px] items-center justify-between gap-3 rounded-[50px] border border-[#CDCDCD] pl-[25px] pr-[15px] text-[14px] font-bold dark:border-neutral-700">
                  {(mode === 'services' ? SERVICE_SORTS : SORTS).find(([k]) => k === sort)?.[1] || 'Recommended'} <ChevronDown size={16} />
                </button>
                {sortOpen && (
                  <ul role="listbox" className="absolute right-0 z-20 mt-1 w-[210px] rounded-lg border border-line bg-white py-2 shadow-pop dark:border-neutral-700 dark:bg-neutral-900">
                    {(mode === 'services' ? SERVICE_SORTS : SORTS).map(([k, label]) => (
                      <li key={k}><button role="option" aria-selected={sort === k} onClick={() => { setParam('sort', k === 'recommended' ? '' : k); setSortOpen(false) }} className={`block w-full px-4 py-2 text-left text-[14px] font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 ${sort === k ? 'text-brand' : ''}`}>{label}</button></li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <CategoryChips category={category} onPick={(c) => setParam('category', c)} />
            {activeFilters.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px]">
                {activeFilters.map((f) => <span key={f} className="rounded-full bg-brand-soft px-3 py-1 font-semibold text-brand">{f}</span>)}
                <button onClick={reset} className="font-semibold text-[#707070] underline hover:text-ink">Clear filters</button>
              </div>
            )}
          </div>

          <div className="mt-[22px] border-t border-line px-4 pb-14 pt-5 dark:border-neutral-800 sm:px-[25px]">
            {list.length === 0 ? (
              <div className="rounded-lg border border-line px-6 py-16 text-center dark:border-neutral-800">
                <p className="text-[18px] font-semibold">No {mode === 'services' ? 'services' : 'creatives'} match these filters</p>
                <p className="mt-2 text-[14px] text-[#707070]">Try another category, a different location or fewer tools.</p>
                <button onClick={reset} className="mt-6 inline-flex h-9 items-center rounded-full bg-brand px-6 text-[14px] font-semibold text-white">Reset filters</button>
              </div>
            ) : mode === 'services' ? (
              <div className="grid gap-x-[21px] gap-y-[30px] md:grid-cols-2">
                {list.slice(0, limit).map((s) => <ServiceCard key={s.id} s={s} owner={byId[s.ownerId]} jobs={jobsBy[s.ownerId] || 0} />)}
              </div>
            ) : (
              <div className="space-y-5">
                {list.slice(0, limit).map((f) => <FreelancerCard key={f.userId} f={f} user={byId[f.userId]} />)}
              </div>
            )}
            {list.length > limit && (
              <div className="mt-8 text-center">
                <button onClick={() => setLimit((l) => l + PAGE)} className="inline-flex h-10 items-center rounded-full border border-line bg-white px-7 text-[15px] font-semibold hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900">Load More</button>
              </div>
            )}
          </div>
        </section>
      </div>
      <HireFooter />

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} aria-label="Close filters" />
          <div className="absolute inset-y-0 left-0 w-[320px] max-w-[88vw] bg-white p-3 dark:bg-neutral-950">
            <Filters mode={mode} setParam={setParam} params={params} countries={countries} onClose={() => setDrawer(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
