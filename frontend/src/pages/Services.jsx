import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '../app/hooks'
import { Star, Clock, SearchX } from 'lucide-react'
import Img from '../components/common/Img'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import { selectServices } from '../features/catalog/catalogSlice'
import { FIELDS } from '../data/fields'
import { selectAllUsers } from '../features/users/usersSlice'

export default function Services() {
  const users = useAppSelector(selectAllUsers)
  const services = useAppSelector(selectServices)
  const [field, setField] = useState('all')
  const [budget, setBudget] = useState('all')
  const [sort, setSort] = useState('rating')
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    const out = services.filter((s) =>
      (field === 'all' || s.field === field) &&
      (budget === 'all' || (budget === 'lt500' ? s.price < 500 : budget === '500-1000' ? s.price >= 500 && s.price <= 1000 : s.price > 1000)) &&
      (!q || s.title.toLowerCase().includes(q.toLowerCase())),
    )
    if (sort === 'price-asc') out.sort((a, b) => a.price - b.price)
    else if (sort === 'price-desc') out.sort((a, b) => b.price - a.price)
    else if (sort === 'fast') out.sort((a, b) => a.deliveryDays - b.deliveryDays)
    else out.sort((a, b) => b.rating - a.rating)
    return out
  }, [services, field, budget, sort, q])
  const usedFields = useMemo(() => FIELDS.filter((f) => services.some((s) => s.field === f.slug)), [services])

  return (
    <div className="container-x py-8">
      <h1 className="font-display text-3xl font-extrabold">Services</h1>
      <p className="mt-1 text-ink-soft">Fixed-price creative services from top freelancers.</p>
      <div className="mt-5 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button className={`chip ${field === 'all' ? 'chip-active' : ''}`} onClick={() => setField('all')}>All</button>
        {usedFields.map((f) => <button key={f.slug} className={`chip whitespace-nowrap ${field === f.slug ? 'chip-active' : ''}`} onClick={() => setField(f.slug)}>{f.name}</button>)}
      </div>
      <div className="my-5 flex flex-wrap items-end gap-3">
        <input className="input h-9 w-64" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search services" aria-label="Search services" />
        <select className="input h-9 w-44" value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Budget">
          <option value="all">Any budget</option><option value="lt500">Under $500</option><option value="500-1000">$500 – $1,000</option><option value="gt1000">$1,000+</option>
        </select>
        <select className="input ml-auto h-9 w-48" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="rating">Top rated</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="fast">Fastest delivery</option>
        </select>
      </div>
      {list.length === 0 ? <EmptyState icon={SearchX} title="No services found" /> : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((s) => {
            const owner = users.find((u) => u.id === s.ownerId)
            return (
              <Link key={s.id} to={`/services/${s.id}`} className="card group overflow-hidden hover:shadow-pop">
                <Img src={s.cover} seed={s.id} className="aspect-[808/632] w-full object-cover" alt="" />
                <div className="p-4">
                  <div className="flex items-center gap-2 text-xs text-ink-soft"><Avatar user={owner} size="xs" link={false} /> {owner?.name}</div>
                  <h3 className="mt-2 font-semibold leading-snug group-hover:underline">{s.title}</h3>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> {s.rating} <span className="text-ink-mute">({s.reviews})</span></span>
                    <span className="flex items-center gap-1 text-ink-soft"><Clock size={13} /> {s.deliveryDays}d</span>
                  </div>
                  <div className="mt-3 border-t border-line pt-3 text-sm dark:border-neutral-800">From <b className="text-lg">${s.price}</b></div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
