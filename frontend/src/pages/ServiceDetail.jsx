import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { ArrowLeft, Check, Clock, RefreshCw, Star, Briefcase, CheckCircle2 } from 'lucide-react'
import Img from '../components/common/Img'
import Avatar from '../components/common/Avatar'
import EmptyState from '../components/common/EmptyState'
import FollowButton from '../components/user/FollowButton'
import DemoBadge from '../components/common/DemoBadge'
import { selectServiceById } from '../features/catalog/catalogSlice'
import { fieldBySlug } from '../data/fields'
import { selectAllUsers } from '../features/users/usersSlice'
import { requestService } from '../features/hiring/hiringSlice'
import { openModal, pushToast } from '../features/ui/uiSlice'
import { selectPublishedProjects } from '../features/projects/projectsSlice'
import ProjectCard from '../components/project/ProjectCard'
import useAuthGate from '../hooks/useAuthGate'

export default function ServiceDetail() {
  const { id } = useParams()
  const s = useAppSelector((st) => selectServiceById(st, id))
  const users = useAppSelector(selectAllUsers)
  const projects = useAppSelector(selectPublishedProjects)
  const requested = useAppSelector((st) => st.hiring.serviceRequests.find((r) => r.serviceId === id))
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const [brief, setBrief] = useState('')
  if (!s) return <EmptyState icon={Briefcase} title="Service not found" action={<Link to="/services" className="btn-primary">Browse services</Link>} />
  const owner = users.find((u) => u.id === s.ownerId)
  const field = fieldBySlug(s.field)
  const samples = projects.filter((p) => p.ownerId === s.ownerId).slice(0, 3)

  const request = gate(() => {
    if (brief.trim().length < 10) return dispatch(pushToast({ type: 'error', message: 'Add a short brief (10+ characters)' }))
    // The API stores the request and opens a conversation with the seller
    dispatch(requestService({ serviceId: s.id, brief: brief.trim() }))
      .unwrap()
      .then(() => {
        dispatch(pushToast({ message: 'Request sent — check your Messages' }))
        setBrief('')
      })
      .catch(() => {})
  }, 'Sign in to request services')

  return (
    <div className="container-x py-8">
      <Link to="/services" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} /> All services</Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <Link to={`/fields/${field?.slug}`} className="text-sm font-semibold text-brand">{field?.name}</Link>
          <h1 className="mt-1 text-3xl font-bold">{s.title}</h1>
          <div className="mt-3 flex items-center gap-3 text-sm">
            <Avatar user={owner} size="sm" />
            <Link to={`/profile/${owner?.username}`} className="font-semibold hover:underline">{owner?.name}</Link>
            <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" /> {s.rating} ({s.reviews} reviews)</span>
          </div>
          <Img src={s.cover} seed={s.id} className="mt-6 aspect-[808/632] w-full rounded-xl object-cover" alt="" />
          <h2 className="mt-8 text-lg font-bold">About this service</h2>
          <p className="mt-2 leading-7 text-ink-soft dark:text-neutral-300">{s.description}</p>
          <h2 className="mt-6 text-lg font-bold">What's included</h2>
          <ul className="mt-2 space-y-2">{s.includes.map((x) => <li key={x} className="flex items-center gap-2 text-sm"><Check size={16} className="text-emerald-600" /> {x}</li>)}</ul>
          {samples.length > 0 && (
            <>
              <h2 className="mb-4 mt-10 text-lg font-bold">Recent work by {owner?.name}</h2>
              <div className="grid gap-6 sm:grid-cols-3">{samples.map((p) => <ProjectCard key={p.id} project={p} showOwner={false} />)}</div>
            </>
          )}
        </div>
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="card p-6">
            <div className="flex items-baseline justify-between"><span className="text-sm text-ink-soft">Starting at</span><span className="text-3xl font-extrabold">${s.price}</span></div>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center gap-2"><Clock size={15} /> {s.deliveryDays}-day delivery</div>
              <div className="flex items-center gap-2"><RefreshCw size={15} /> {s.revisions} revisions</div>
            </div>
            {requested ? (
              <div className="mt-5 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10"><CheckCircle2 size={16} /> Request sent · {requested.status}</div>
            ) : (
              <>
                <label className="label mt-5" htmlFor="brief">Your brief</label>
                <textarea id="brief" rows={4} className="textarea" value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="Describe what you need…" />
                <button className="btn-primary btn-lg mt-3 w-full" onClick={request}>Request Service</button>
              </>
            )}
            <button className="btn-outline mt-2 w-full" onClick={gate(() => dispatch(openModal({ type: 'message', props: { userId: s.ownerId } })), 'Sign in to send messages')}>Contact {owner?.name.split(' ')[0]}</button>
            <p className="mt-3 flex items-center justify-center gap-2 text-xs text-ink-mute">No payment is taken <DemoBadge /></p>
          </div>
          <div className="card mt-4 flex items-center gap-3 p-4">
            <Avatar user={owner} />
            <div className="min-w-0 flex-1"><div className="truncate font-semibold">{owner?.name}</div><div className="truncate text-xs text-ink-soft">{owner?.location}</div></div>
            <FollowButton userId={s.ownerId} size="sm" />
          </div>
        </aside>
      </div>
    </div>
  )
}
