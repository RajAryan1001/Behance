import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { ArrowLeft, CheckCircle2, Pause, Play, RotateCcw, FileQuestion } from 'lucide-react'
import Img from '../../components/common/Img'
import EmptyState from '../../components/common/EmptyState'
import { CourseCard } from '../../components/resources/ResourceCards'
import { selectCourseBySlug, selectCourses } from '../../features/catalog/catalogSlice'
import { toggleCourseComplete } from '../../features/resources/resourcesSlice'
import { pushToast } from '../../features/ui/uiSlice'

// Demo player: no real video ships with the project, so this simulates playback over the chapters.
const DEMO_SECONDS = 20

export default function CoursePage() {
  const { slug } = useParams()
  const c = useAppSelector((s) => selectCourseBySlug(s, slug))
  const courses = useAppSelector(selectCourses)
  const dispatch = useAppDispatch()
  const done = useAppSelector((s) => (s.resources?.completedCourses || []).includes(slug))
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const timer = useRef(null)

  useEffect(() => {
    if (!playing) return
    timer.current = setInterval(() => setT((v) => Math.min(DEMO_SECONDS, v + 0.25)), 250)
    return () => clearInterval(timer.current)
  }, [playing])
  useEffect(() => {
    if (t >= DEMO_SECONDS && playing) {
      setPlaying(false)
      if (!done) { dispatch(toggleCourseComplete(slug)); dispatch(pushToast({ message: 'Course marked as watched' })) }
    }
  }, [t, playing, done, dispatch, slug])
  useEffect(() => { setT(0); setPlaying(false) }, [slug])

  if (!c) return <EmptyState icon={FileQuestion} title="Course not found" action={<Link to="/resources/guides" className="btn-primary">Career Guides</Link>} />
  const pct = (t / DEMO_SECONDS) * 100
  const chapter = Math.min(c.chapters.length - 1, Math.floor((pct / 100) * c.chapters.length))
  const more = courses.filter((x) => x.slug !== slug).slice(0, 3)

  return (
    <div className="mx-auto max-w-[1089px] px-6 py-10 font-clean xl:px-0">
      <Link to="/resources/guides" className="inline-flex items-center gap-1 font-sans text-[14px] font-semibold text-[#707070] hover:text-ink"><ArrowLeft size={16} /> Career Guides</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <div className="relative overflow-hidden rounded-xl bg-black">
            <Img src={c.image.replace('/700/394', '/1280/720')} seed={c.slug} alt="" className={`aspect-video w-full object-cover transition-opacity ${playing ? 'opacity-60' : 'opacity-90'}`} />
            <button onClick={() => (t >= DEMO_SECONDS ? (setT(0), setPlaying(true)) : setPlaying((p) => !p))} className="absolute inset-0 flex items-center justify-center" aria-label={playing ? 'Pause' : 'Play'}>
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg">{playing ? <Pause size={26} /> : t >= DEMO_SECONDS ? <RotateCcw size={24} /> : <Play size={26} className="ml-1" />}</span>
            </button>
            {playing && <p className="absolute bottom-10 left-4 right-4 text-[18px] font-bold text-white drop-shadow">{c.chapters[chapter]}</p>}
            <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/30"><div className="h-full bg-[#EB1000] transition-[width]" style={{ width: `${pct}%` }} /></div>
          </div>
          <p className="mt-2 font-sans text-[12px] text-ink-mute">Demo preview — playback is simulated; no video file is included.</p>
          <h1 className="mt-5 text-[32px] font-extrabold leading-tight tracking-[-1px] sm:text-[40px]">{c.title}</h1>
          <p className="mt-2 text-[18px] text-[#707070]">Hosted by {c.host} · {c.parts} part{c.parts > 1 ? 's' : ''} • {c.minutes} minutes</p>
          <button onClick={() => { dispatch(toggleCourseComplete(slug)); dispatch(pushToast({ message: done ? 'Marked as not watched' : 'Course marked as watched' })) }}
            className={`mt-5 inline-flex h-9 items-center gap-2 rounded-full px-5 font-sans text-[14px] font-semibold ${done ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10' : 'border border-line hover:border-neutral-400 dark:border-neutral-700'}`}>
            <CheckCircle2 size={16} /> {done ? 'Watched' : 'Mark as watched'}
          </button>
        </div>
        <aside>
          <h2 className="text-[22px] font-extrabold">Chapters</h2>
          <ol className="mt-3 space-y-2">
            {c.chapters.map((ch, i) => (
              <li key={ch}>
                <button onClick={() => { setT((i / c.chapters.length) * DEMO_SECONDS); setPlaying(true) }}
                  className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-[16px] ${playing && chapter === i ? 'border-[#EB1000] bg-[#FFEDEB] dark:bg-red-500/10' : 'border-line hover:border-neutral-400 dark:border-neutral-700'}`}>
                  <span className="font-sans text-[13px] font-semibold text-[#707070]">{String(i + 1).padStart(2, '0')}</span> {ch}
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
      <section className="mt-20">
        <h2 className="text-[30px] font-extrabold tracking-[-1px]">More videos</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <CourseCard key={x.slug} c={x} />)}</div>
      </section>
    </div>
  )
}
