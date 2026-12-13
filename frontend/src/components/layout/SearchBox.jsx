import { useMemo, useRef, useState, useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Clock, X, Hash } from 'lucide-react'
import useClickOutside from '../../hooks/useClickOutside'
import { buildSuggestions, clearRecent, commitSearch } from '../../features/search/searchSlice'
import { selectPublishedProjects } from '../../features/projects/projectsSlice'
import { selectAllUsers } from '../../features/users/usersSlice'
import Img from '../common/Img'
import Avatar from '../common/Avatar'

export default function SearchBox({ className = '', autoFocus = false, onDone }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const recent = useAppSelector((s) => s.search.recent)
  const projects = useAppSelector(selectPublishedProjects)
  const users = useAppSelector(selectAllUsers)
  const sugg = useMemo(() => buildSuggestions(q, projects, users), [q, projects, users])
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)

  const go = (term) => {
    const t = term.trim()
    if (!t) return
    dispatch(commitSearch(t))
    setOpen(false)
    setQ('')
    onDone?.()
    navigate(`/search?q=${encodeURIComponent(t)}`)
  }
  const done = () => {
    setOpen(false)
    setQ('')
    onDone?.()
  }
  const hasSugg = sugg.projects.length + sugg.people.length + sugg.fields.length > 0

  return (
    <div ref={ref} className={`relative ${className}`}>
      <form onSubmit={(e) => { e.preventDefault(); go(q) }} className="flex h-10 items-center gap-2 rounded-full bg-neutral-100 px-4 dark:bg-neutral-900">
        <Search size={16} className="text-ink-mute" />
        <input
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => { setQ(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)}
          placeholder="Search…"
          aria-label="Search CreativeHub"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-mute"
        />
        {q && <button type="button" onClick={() => setQ('')} aria-label="Clear"><X size={14} className="text-ink-mute" /></button>}
      </form>
      {open && (
        <div className="menu left-0 right-0 max-h-[70vh] overflow-auto py-3">
          {!q.trim() ? (
            <>
              <div className="flex items-center justify-between px-4 pb-2 text-[11px] font-bold uppercase tracking-wide text-ink-mute">
                Recent searches
                {recent.length > 0 && <button className="normal-case text-brand" onClick={() => dispatch(clearRecent())}>Clear</button>}
              </div>
              {recent.length === 0 && <div className="px-4 py-2 text-sm text-ink-soft">No recent searches</div>}
              {recent.map((r) => (
                <button key={r} className="menu-item" onClick={() => go(r)}><Clock size={14} className="text-ink-mute" /> {r}</button>
              ))}
            </>
          ) : !hasSugg ? (
            <button className="menu-item" onClick={() => go(q)}><Search size={14} /> Search for “{q}”</button>
          ) : (
            <>
              <button className="menu-item font-semibold" onClick={() => go(q)}><Search size={14} /> Search for “{q}”</button>
              {sugg.fields.map((f) => (
                <Link key={f.slug} to={`/fields/${f.slug}`} onClick={done} className="menu-item"><Hash size={14} className="text-ink-mute" /> {f.name} <span className="ml-auto text-xs text-ink-mute">Field</span></Link>
              ))}
              {sugg.projects.length > 0 && <div className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-ink-mute">Projects</div>}
              {sugg.projects.map((p) => (
                <Link key={p.id} to={`/project/${p.slug}`} onClick={done} className="menu-item">
                  <Img src={p.cover} seed={p.id} className="h-8 w-10 rounded object-cover" /> <span className="truncate">{p.title}</span>
                </Link>
              ))}
              {sugg.people.length > 0 && <div className="px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-ink-mute">People</div>}
              {sugg.people.map((u) => (
                <Link key={u.id} to={`/profile/${u.username}`} onClick={done} className="menu-item">
                  <Avatar user={u} size="sm" link={false} /> <span className="truncate">{u.name}</span>
                </Link>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
