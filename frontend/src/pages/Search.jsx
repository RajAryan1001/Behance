import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Search as SearchIcon, X, SearchX, Check, ChevronDown } from 'lucide-react'
import Tabs from '../components/common/Tabs'
import ProjectGrid from '../components/project/ProjectGrid'
import CreatorCard from '../components/user/CreatorCard'
import EmptyState from '../components/common/EmptyState'
import Img from '../components/common/Img'
import Dropdown from '../components/common/Dropdown'
import { commitSearch, resetFilters, selectSearchResults, setFilter, setQuery, setSearchType } from '../features/search/searchSlice'
import { openModal } from '../features/ui/uiSlice'
import { FIELDS, SORT_OPTIONS, TOOLS } from '../data/fields'
import useAuthGate from '../hooks/useAuthGate'

const SUGGESTED = ['logo', 'poster', 'mobile app', 'illustration', 'packaging', 'blender', 'portrait']

export default function Search() {
  const [params, setParams] = useSearchParams()
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const { query, type, filters } = useAppSelector((s) => s.search)
  const results = useAppSelector(selectSearchResults)
  const [input, setInput] = useState(params.get('q') || '')

  // URL -> Redux
  useEffect(() => {
    const q = params.get('q') || ''
    dispatch(setQuery(q))
    setInput(q)
    const t = params.get('type')
    if (t && ['projects', 'people', 'categories'].includes(t)) dispatch(setSearchType(t))
  }, [params, dispatch])

  const submit = (e) => {
    e.preventDefault()
    dispatch(commitSearch(input))
    const next = new URLSearchParams(params)
    if (input.trim()) next.set('q', input.trim())
    else next.delete('q')
    setParams(next)
  }
  const changeType = (t) => {
    dispatch(setSearchType(t))
    const next = new URLSearchParams(params)
    next.set('type', t)
    setParams(next, { replace: true })
  }
  const f = (key) => (e) => dispatch(setFilter({ key, value: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const hasFilters = filters.field !== 'all' || filters.tool !== 'all' || filters.location || filters.availableOnly

  return (
    <div className="container-x py-8">
      <form onSubmit={submit} className="flex h-14 items-center gap-2 rounded-full border border-line bg-white pl-5 pr-2 shadow-sm sm:gap-3 focus-within:border-brand dark:border-neutral-700 dark:bg-neutral-900">
        <SearchIcon size={20} className="shrink-0 text-ink-mute" />
        <input value={input} onChange={(e) => setInput(e.target.value)} className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-lg" placeholder="Search projects, people, fields, tools…" aria-label="Search query" autoFocus />
        {input && <button type="button" className="icon-btn" aria-label="Clear" onClick={() => { setInput(''); setParams({}) }}><X size={18} /></button>}
        <button className="btn-primary">Search</button>
      </form>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-ink-soft">Try:</span>
        {SUGGESTED.map((s) => (
          <button key={s} className="chip h-7" onClick={() => { dispatch(commitSearch(s)); setParams({ q: s, type }) }}>{s}</button>
        ))}
      </div>

      <h1 className="mt-8 text-2xl font-bold">
        {query ? <>Results for “{query}”</> : 'Browse everything'}
      </h1>

      <Tabs
        className="mt-3"
        value={type}
        onChange={changeType}
        tabs={[
          { value: 'projects', label: 'Projects', count: results.projects.length },
          { value: 'people', label: 'People', count: results.people.length },
          { value: 'categories', label: 'Creative Fields', count: results.categories.length },
        ]}
      />

      {type !== 'categories' && (
        <div className="my-5 flex flex-wrap items-end gap-3">
          <label className="w-48"><span className="label">Creative Field</span>
            <select className="input h-9" value={filters.field} onChange={f('field')}>
              <option value="all">All fields</option>
              {FIELDS.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}
            </select>
          </label>
          {type === 'projects' && (
            <label className="w-44"><span className="label">Tools</span>
              <select className="input h-9" value={filters.tool} onChange={f('tool')}>
                <option value="all">All tools</option>
                {TOOLS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
          )}
          <label className="w-48"><span className="label">Location</span>
            <input className="input h-9" value={filters.location} onChange={f('location')} placeholder="City or country" />
          </label>
          {type === 'people' && (
            <label className="flex h-9 items-center gap-2 text-sm font-medium"><input type="checkbox" checked={filters.availableOnly} onChange={f('availableOnly')} /> Available for hire</label>
          )}
          {hasFilters && <button className="btn-ghost h-9" onClick={() => dispatch(resetFilters())}>Reset</button>}
          {type === 'projects' && (
            <Dropdown align="right" className="ml-auto" trigger={({ toggle }) => (
              <button onClick={toggle} className="chip h-9">Sort: {SORT_OPTIONS.find((o) => o.value === filters.sort)?.label} <ChevronDown size={14} /></button>
            )}>
              {SORT_OPTIONS.map((o) => (
                <button key={o.value} data-close className="menu-item" onClick={() => dispatch(setFilter({ key: 'sort', value: o.value }))}>
                  {o.label} {filters.sort === o.value && <Check size={14} className="ml-auto text-brand" />}
                </button>
              ))}
            </Dropdown>
          )}
        </div>
      )}

      {type === 'projects' && (
        <ProjectGrid projects={results.projects} emptyTitle={`No projects found${query ? ` for “${query}”` : ''}`} emptyText="Check the spelling, try a broader term, or reset filters." emptyAction={<button className="btn-outline" onClick={() => { dispatch(resetFilters()); setParams({}) }}>Clear search</button>} />
      )}
      {type === 'people' && (results.people.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.people.map((u) => (
            <CreatorCard key={u.id} user={u} showHire={u.availableForHire} onHire={gate(() => dispatch(openModal({ type: 'hire', props: { userId: u.id } })), 'Sign in to hire creators')} />
          ))}
        </div>
      ) : <EmptyState icon={SearchX} title="No people found" text="Try another name, skill or location." />)}
      {type === 'categories' && (results.categories.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.categories.map((c) => (
            <Link key={c.slug} to={`/fields/${c.slug}`} className="group relative aspect-[16/9] overflow-hidden rounded-xl">
              <Img src={`https://picsum.photos/seed/${c.seed}/600/340`} seed={c.slug} className="h-full w-full object-cover transition-transform group-hover:scale-105" alt="" />
              <span className="absolute inset-0 bg-black/40" />
              <span className="absolute bottom-3 left-4 text-lg font-bold text-white">{c.name}</span>
            </Link>
          ))}
        </div>
      ) : <EmptyState icon={SearchX} title="No matching creative fields" />)}
    </div>
  )
}
