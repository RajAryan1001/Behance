import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { ArrowLeft, Bookmark, Share2, FileQuestion } from 'lucide-react'
import Img from '../../components/common/Img'
import EmptyState from '../../components/common/EmptyState'
import { ArticleCard } from '../../components/resources/ResourceCards'
import { selectArticleBySlug, selectArticles } from '../../features/catalog/catalogSlice'
import { setQuizResult, toggleSaveArticle } from '../../features/resources/resourcesSlice'
import { openModal, pushToast } from '../../features/ui/uiSlice'
import useAuthGate from '../../hooks/useAuthGate'

const QUESTIONS = [
  ['Pick a soundtrack for your work session', ['Lo-fi beats', 'Loud synth-pop', 'Film scores', 'Silence']],
  ['Your go-to colour palette is…', ['Muted earth tones', 'Neon & clashing', 'Black, white, one accent', 'Pastels']],
  ['Where do references come from?', ['Old books & archives', 'Street & signage', 'Museums & film', 'Nature walks']],
  ['How messy is your board?', ['Neat grid', 'Total chaos', 'Clusters by theme', 'One perfect image']],
  ['Dream brief?', ['Packaging for a bakery', 'Festival identity', 'Album artwork', 'Botanical book']],
]
const RESULTS = ['Analog Archivist', 'Neon Remixer', 'Cinematic Minimalist', 'Soft Naturalist']

function Quiz() {
  const dispatch = useAppDispatch()
  const saved = useAppSelector((s) => s.resources?.quizResult)
  const [answers, setAnswers] = useState({})
  const complete = Object.keys(answers).length === QUESTIONS.length
  const finish = () => {
    const counts = [0, 0, 0, 0]
    Object.values(answers).forEach((i) => (counts[i] += 1))
    const r = RESULTS[counts.indexOf(Math.max(...counts))]
    dispatch(setQuizResult(r))
    dispatch(pushToast({ message: `You’re a ${r}!` }))
  }
  if (saved && !Object.keys(answers).length)
    return (
      <div className="mt-8 rounded-xl bg-[#FFEDEB] p-6 dark:bg-red-500/10">
        <p className="text-[15px] text-[#707070]">Your moodboard style</p>
        <p className="mt-1 text-[30px] font-extrabold tracking-[-1px] text-[#EB1000]">{saved}</p>
        <div className="mt-4 flex gap-2 font-sans">
          <Link to="/moodboards" className="btn-primary btn-sm">Start a moodboard</Link>
          <button className="btn-outline btn-sm" onClick={() => dispatch(setQuizResult(null))}>Retake quiz</button>
        </div>
      </div>
    )
  return (
    <div className="mt-8 space-y-6">
      {QUESTIONS.map(([qq, opts], qi) => (
        <fieldset key={qq} className="rounded-xl border border-line p-5 dark:border-neutral-800">
          <legend className="px-1 text-[18px] font-bold">{qi + 1}. {qq}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {opts.map((o, oi) => (
              <label key={o} className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[16px] ${answers[qi] === oi ? 'border-brand bg-brand-soft dark:bg-blue-500/10' : 'border-line dark:border-neutral-700'}`}>
                <input type="radio" name={`q${qi}`} checked={answers[qi] === oi} onChange={() => setAnswers((a) => ({ ...a, [qi]: oi }))} className="accent-brand" /> {o}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <button disabled={!complete} onClick={finish} className="btn-primary font-sans">See my mixtape</button>
    </div>
  )
}

export default function ArticlePage() {
  const { slug } = useParams()
  const a = useAppSelector((s) => selectArticleBySlug(s, slug))
  const articles = useAppSelector(selectArticles)
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const saved = useAppSelector((s) => (s.resources?.savedArticles || []).includes(slug))
  if (!a) return <EmptyState icon={FileQuestion} title="Article not found" action={<Link to="/resources/guides" className="btn-primary">Career Guides</Link>} />
  const more = articles.filter((x) => x.slug !== slug).slice(0, 3)
  return (
    <div className="mx-auto max-w-[1089px] px-6 py-10 font-clean xl:px-0">
      <Link to="/resources/guides" className="inline-flex items-center gap-1 font-sans text-[14px] font-semibold text-[#707070] hover:text-ink"><ArrowLeft size={16} /> Career Guides</Link>
      <article className="mx-auto mt-6 max-w-[720px]">
        <p className="font-sans text-[13px] font-semibold uppercase tracking-wide text-[#EB1000]">{a.category} · {a.readMins} min read</p>
        <h1 className="mt-2 text-[40px] font-extrabold leading-[1.05] tracking-[-1.4px] sm:text-[52px]">{a.title}</h1>
        <p className="mt-4 text-[20px] leading-[26px] tracking-[-0.6px] text-[#707070]">{a.excerpt}</p>
        <div className="mt-6 flex gap-2 font-sans">
          <button className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-4 text-[14px] font-semibold ${saved ? 'border-brand bg-brand-soft text-brand' : 'border-line hover:border-neutral-400 dark:border-neutral-700'}`}
            onClick={gate(() => { dispatch(toggleSaveArticle(slug)); dispatch(pushToast({ message: saved ? 'Removed from saved' : 'Article saved' })) }, 'Sign in to save articles')}>
            <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved' : 'Save'}
          </button>
          <button className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-4 text-[14px] font-semibold hover:border-neutral-400 dark:border-neutral-700" onClick={() => dispatch(openModal({ type: 'share', props: { url: `/resources/articles/${slug}`, title: a.title } }))}><Share2 size={14} /> Share</button>
        </div>
        <Img src={a.image.replace('/700/394', '/1440/810')} seed={a.slug} alt="" className="mt-8 aspect-video w-full rounded-xl object-cover" />
        <div className="mt-8 space-y-5 text-[19px] leading-[30px] text-ink dark:text-neutral-200">{a.body.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>
        {a.quiz && <Quiz />}
      </article>
      <section className="mt-20">
        <h2 className="text-[30px] font-extrabold tracking-[-1px]">Keep reading</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <ArticleCard key={x.slug} a={x} />)}</div>
      </section>
    </div>
  )
}
