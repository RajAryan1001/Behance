import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { ArrowLeft, Eye, Pause, Play, RotateCcw, FileQuestion } from 'lucide-react'
import Img from '../../components/common/Img'
import EmptyState from '../../components/common/EmptyState'
import LiveCard, { ToolBadge } from '../../components/resources/LiveCard'
import { TOOL_BADGE } from '../../components/resources/toolBadges'
import { selectLiveEventById, selectLiveEvents } from '../../features/catalog/catalogSlice'
import { toggleCourseComplete } from '../../features/resources/resourcesSlice'
import { pushToast } from '../../features/ui/uiSlice'

const DEMO_SECONDS = 20

// Live-stream replay page with a simulated player (no video files ship with the demo).
export default function LivePage() {
  const { id } = useParams()
  const ev = useAppSelector((s) => selectLiveEventById(s, id))
  const liveEvents = useAppSelector(selectLiveEvents)
  const dispatch = useAppDispatch()
  const watched = useAppSelector((s) => (s.resources?.completedCourses || []).includes(id))
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  useEffect(() => {
    if (!playing) return
    const iv = setInterval(() => setT((v) => Math.min(DEMO_SECONDS, v + 0.25)), 250)
    return () => clearInterval(iv)
  }, [playing])
  useEffect(() => {
    if (t >= DEMO_SECONDS && playing) {
      setPlaying(false)
      if (!watched) { dispatch(toggleCourseComplete(id)); dispatch(pushToast({ message: 'Replay marked as watched' })) }
    }
  }, [t, playing, watched, dispatch, id])
  useEffect(() => { setT(0); setPlaying(false) }, [id])

  if (!ev) return <EmptyState icon={FileQuestion} title="Replay not found" action={<Link to="/resources/guides" className="btn-primary">Career Guides</Link>} />
  const more = liveEvents.filter((x) => x.id !== id).slice(0, 3)
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-10 font-clean sm:px-8">
      <Link to="/resources/guides" className="inline-flex items-center gap-1 font-sans text-[14px] font-semibold text-[#707070] hover:text-ink"><ArrowLeft size={16} /> Career Guides</Link>
      <div className="mx-auto mt-6 max-w-[960px]">
        <div className="relative overflow-hidden rounded-lg bg-black">
          <Img src={ev.image.replace('/700/394', '/1280/720')} seed={ev.id} alt="" className={`aspect-video w-full object-cover ${playing ? 'opacity-60' : 'opacity-90'}`} />
          <span className="absolute left-3 top-3 rounded-full bg-[#EB1000] px-2.5 py-0.5 font-sans text-[12px] font-bold text-white">REPLAY</span>
          <button onClick={() => (t >= DEMO_SECONDS ? (setT(0), setPlaying(true)) : setPlaying((p) => !p))} className="absolute inset-0 flex items-center justify-center" aria-label={playing ? 'Pause' : 'Play'}>
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg">{playing ? <Pause size={26} /> : t >= DEMO_SECONDS ? <RotateCcw size={24} /> : <Play size={26} className="ml-1" />}</span>
          </button>
          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/30"><div className="h-full bg-[#EB1000]" style={{ width: `${(t / DEMO_SECONDS) * 100}%` }} /></div>
        </div>
        <p className="mt-2 font-sans text-[12px] text-ink-mute">Demo preview — playback is simulated; no video file is included.</p>
        <div className="mt-4 flex items-start justify-between gap-4">
          <h1 className="text-[30px] font-extrabold leading-tight tracking-[-1px] sm:text-[36px]">{ev.title}</h1>
          <ToolBadge tool={ev.tool} size={36} />
        </div>
        <p className="mt-2 flex flex-wrap items-center gap-3 text-[17px] text-[#707070]">
          {ev.host} · {new Date(ev.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {ev.duration}
          <span className="flex items-center gap-1"><Eye size={16} /> {ev.views.toLocaleString()} views</span>
          <span>· {TOOL_BADGE[ev.tool]?.label}</span>
        </p>
      </div>
      <section className="mt-16">
        <h2 className="text-[34px] font-extrabold tracking-[-0.88px]">More live events</h2>
        <div className="mt-5 grid gap-[44px] sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <LiveCard key={x.id} ev={x} />)}</div>
      </section>
    </div>
  )
}
