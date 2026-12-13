import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Search, ChevronDown, X, Check, Briefcase, Hash, Store } from 'lucide-react'
import Dropdown from '../common/Dropdown'
import { FIELDS, SORT_OPTIONS, TOOLS } from '../../data/fields'
import { setGridLayout } from '../../features/ui/uiSlice'
import { commitSearch } from '../../features/search/searchSlice'

// Icons drawn to match the reference's line weights
const FilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
    <path d="M2 5h9M15 5h3M2 10h3M9 10h9M2 15h7M13 15h5" strokeLinecap="round" />
    <circle cx="13" cy="5" r="2" /><circle cx="7" cy="10" r="2" /><circle cx="11" cy="15" r="2" />
  </svg>
)
const SortIcon = () => (
  <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <path d="M1 2h20M4 8h14M7 14h8" strokeLinecap="round" />
  </svg>
)
const Caret = () => (
  <svg width="8" height="5" viewBox="0 0 8 5" aria-hidden><path d="M0 0h8L4 5z" fill="currentColor" /></svg>
)

// Behance-style browse bar: Filter • search pill with Projects / People / More • sort icon.
export default function FilterBar({ values, set, reset, hideField = false, resultCount, searchMode = 'local' }) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const layout = useAppSelector((s) => s.ui.gridLayout)
  const [open, setOpen] = useState(values.field !== 'all' || values.tool !== 'all' || !!values.location)
  const [q, setQ] = useState(values.q)
  const activeCount = [values.field !== 'all' && !hideField, values.tool !== 'all', !!values.location].filter(Boolean).length

  const goSearch = (type, term = q) => {
    if (term.trim()) dispatch(commitSearch(term))
    const params = new URLSearchParams()
    if (term.trim()) params.set('q', term.trim())
    params.set('type', type)
    navigate(`/search?${params}`)
  }
  const submit = (e) => {
    e.preventDefault()
    if (searchMode === 'global') goSearch('projects')
    else set('q', q)
  }

  const tab = (active) =>
    `inline-flex h-8 items-center gap-1.5 rounded-full border px-3.5 text-[14px] font-semibold leading-none ${
      active ? 'border-line bg-white text-ink dark:border-neutral-600 dark:bg-neutral-800 dark:text-white' : 'border-transparent text-[#707070] hover:text-ink dark:text-neutral-400 dark:hover:text-white'
    }`

  return (
    <div className="sticky top-[55px] z-30 -mx-4 bg-white px-4 py-3 sm:-mx-6 sm:px-6 dark:bg-neutral-950">
      <div className="flex items-center">
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[14px] font-semibold sm:px-6 ${
            open ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-line text-ink hover:border-neutral-400 dark:border-neutral-700 dark:text-white'
          }`}
        >
          <FilterIcon /> <span className="hidden sm:inline">Filter</span>
          {activeCount > 0 && <span className="rounded-full bg-brand px-1.5 text-[11px] leading-[18px] text-white">{activeCount}</span>}
        </button>

        <form onSubmit={submit} className="ml-3 flex h-11 min-w-0 flex-1 items-center rounded-full border border-line bg-[#F9F9F9] pl-4 pr-1.5 sm:ml-4 sm:pl-5 dark:border-neutral-700 dark:bg-neutral-900">
          <Search size={20} strokeWidth={1.6} className="shrink-0 text-ink" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              if (searchMode === 'local') set('q', e.target.value)
            }}
            placeholder={searchMode === 'global' ? 'Search CreativeHub...' : 'Search these projects...'}
            className="ml-3 h-full min-w-0 flex-1 bg-transparent text-[16px] font-semibold text-ink outline-none placeholder:font-semibold placeholder:text-[#707070] dark:text-white"
            aria-label="Search"
          />
          {q && (
            <button type="button" onClick={() => { setQ(''); if (searchMode === 'local') set('q', '') }} className="icon-btn mr-1 h-7 w-7" aria-label="Clear search"><X size={15} /></button>
          )}
          <div className="hidden items-center md:flex">
            <button type="button" className={tab(true)} aria-pressed="true" onClick={() => searchMode === 'global' && q.trim() && goSearch('projects')}>Projects</button>
            <button type="button" className={tab(false)} onClick={() => goSearch('people')}>People</button>
            <Dropdown align="right" trigger={({ toggle, open: o }) => (
              <button type="button" onClick={toggle} aria-expanded={o} className="inline-flex h-8 items-center gap-1.5 pl-3.5 pr-3 text-[14px] font-semibold text-[#707070] hover:text-ink dark:text-neutral-400 dark:hover:text-white">
                More <ChevronDown size={18} strokeWidth={2} />
              </button>
            )}>
              <button type="button" data-close className="menu-item" onClick={() => goSearch('categories')}><Hash size={15} /> Creative Fields</button>
              <button type="button" data-close className="menu-item" onClick={() => navigate('/services')}><Store size={15} /> Services</button>
              <button type="button" data-close className="menu-item" onClick={() => navigate('/jobs')}><Briefcase size={15} /> Jobs</button>
            </Dropdown>
          </div>
        </form>

        <Dropdown align="right" className="ml-3 sm:ml-6" menuClassName="w-56" trigger={({ toggle, open: o }) => (
          <button onClick={toggle} aria-expanded={o} aria-label="Sort and view options" className="inline-flex h-[38px] w-[42px] items-center justify-between text-ink dark:text-white">
            <SortIcon /> <Caret />
          </button>
        )}>
          <div className="px-4 pb-1 pt-1 text-[11px] font-bold uppercase tracking-wide text-ink-mute">Sort by</div>
          {SORT_OPTIONS.map((o) => (
            <button key={o.value} data-close className="menu-item" onClick={() => set('sort', o.value)}>
              {o.label} {values.sort === o.value && <Check size={14} className="ml-auto text-brand" />}
            </button>
          ))}
          <div className="mt-2 border-t border-line px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-ink-mute dark:border-neutral-800">View</div>
          {[['grid', 'Grid'], ['masonry', 'Masonry']].map(([v, l]) => (
            <button key={v} data-close className="menu-item" onClick={() => dispatch(setGridLayout(v))}>
              {l} {layout === v && <Check size={14} className="ml-auto text-brand" />}
            </button>
          ))}
        </Dropdown>
      </div>

      {open && (
        <div className="mt-3 flex flex-wrap items-end gap-3 animate-fadeIn">
          {!hideField && (
            <label className="w-48">
              <span className="label">Creative Field</span>
              <select className="input h-9 rounded-full" value={values.field} onChange={(e) => set('field', e.target.value)}>
                <option value="all">All fields</option>
                {FIELDS.map((f) => <option key={f.slug} value={f.slug}>{f.name}</option>)}
              </select>
            </label>
          )}
          <label className="w-44">
            <span className="label">Tools used</span>
            <select className="input h-9 rounded-full" value={values.tool} onChange={(e) => set('tool', e.target.value)}>
              <option value="all">All tools</option>
              {TOOLS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="w-48">
            <span className="label">Location</span>
            <input className="input h-9 rounded-full" placeholder="City or country" value={values.location} onChange={(e) => set('location', e.target.value)} />
          </label>
          {(activeCount > 0 || values.q) && (
            <button className="btn-ghost h-9" onClick={() => { reset(); setQ('') }}>Clear all</button>
          )}
          {resultCount !== undefined && <span className="ml-auto pb-2 text-sm text-ink-soft">{resultCount.toLocaleString()} results</span>}
        </div>
      )}
    </div>
  )
}
