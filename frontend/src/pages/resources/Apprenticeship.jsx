import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { ChevronDown, CheckCircle2, Circle, Lock } from 'lucide-react'
import Img from '../../components/common/Img'
import Modal from '../../components/common/Modal'
import { PortalArt } from '../../components/resources/Art'
import { APPRENTICESHIP_HERO_IMAGE } from '../../data/resources'
import { selectAllProjects } from '../../features/projects/projectsSlice'
import { selectApprenticeship } from '../../features/catalog/catalogSlice'
import { ME_ID } from '../../features/auth/authSlice'
import { applyApprenticeship, withdrawApprenticeship, togglePayouts, submitMentor, submitHost } from '../../features/resources/resourcesSlice'
import { pushToast } from '../../features/ui/uiSlice'
import useAuthGate from '../../hooks/useAuthGate'

const RED = '#EB1000'

// ---------- Icons (red line icons drawn for CreativeHub) ----------
const PortfolioIcon = ({ size = 68 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={RED} strokeWidth="2.6" strokeLinejoin="round" aria-hidden>
    <rect x="4" y="7" width="22" height="28" rx="2" transform="rotate(-8 15 21)" />
    <path d="M10 15h10M10 20h6" />
    <rect x="18" y="22" width="26" height="18" rx="2" />
    <path d="M26 22v-4h10v4M18 30h26M31 28v4" />
  </svg>
)
const PayoutIcon = ({ size = 68 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={RED} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    <rect x="4" y="6" width="40" height="28" rx="4" />
    <path d="M10 14h12M10 20h12M10 26h8M24 40h0M18 42h12M24 34v8" />
    <path d="M37 13c-1-2-6-2-6 1s6 2 6 5-5 3-6 1M34 10v2M34 23v2" />
  </svg>
)
const CapIcon = ({ size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={RED} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
    <path d="M2 18l22-9 22 9-22 9z" /><path d="M12 22v10c6 5 18 5 24 0V22" /><path d="M6 20v16" /><rect x="3" y="36" width="6" height="8" rx="1" />
  </svg>
)

// ---------- Fictional employer wordmarks ----------
function EmployerLogo({ e }) {
  switch (e.style) {
    case 'box': return <span className="flex h-[60px] w-[60px] items-center justify-center bg-black font-sans text-[10px] font-bold tracking-tight text-white">{e.name}</span>
    case 'stack': return <span className="font-sans leading-tight text-black"><span className="block text-[15px] font-bold">{e.name}</span><span className="block text-[13px] text-neutral-600">{e.sub}</span></span>
    case 'heavy': return <span className="font-sans text-[36px] font-black tracking-[-0.04em] text-black">{e.name}</span>
    case 'script': return <span className="font-serif text-[34px] italic tracking-tight text-[#3F7FE0]">{e.name}</span>
    case 'condensed': return <span className="font-sans text-[34px] font-bold tracking-[-0.06em] text-black" style={{ fontStretch: '70%' }}>{e.name}</span>
    case 'outline': return <span className="font-sans text-[36px] font-black tracking-[0.08em] text-transparent" style={{ WebkitTextStroke: '1.5px #000' }}>{e.name}</span>
    case 'bubble': return <span className="relative inline-block bg-black px-3 py-2 font-sans text-[15px] font-bold tracking-[0.12em] text-white">{e.name}<span className="absolute -bottom-3 left-6 h-0 w-0 border-l-[10px] border-r-[6px] border-t-[12px] border-l-transparent border-r-transparent border-t-black" /></span>
    case 'serif': return <span className="font-serif text-[38px] tracking-tight text-[#D2102B]">{e.name}</span>
    case 'block': return <span className="font-sans text-[28px] font-black tracking-[-0.03em] text-black" style={{ fontStretch: '125%' }}>{e.name}</span>
    case 'dots': return <span className="font-sans text-[36px] font-extrabold tracking-tight text-[#FF6B1A]">{e.name}<span className="text-[#FFB21A]">•••</span></span>
    default: return <span className="font-sans text-[24px] font-bold">{e.name}</span>
  }
}

// ---------- Small forms in modals ----------
function MentorModal({ onClose }) {
  const dispatch = useAppDispatch()
  const me = useAppSelector((s) => s.auth.user)
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { name: me?.name || '', email: me?.email || '', discipline: 'Design', years: '5–10' } })
  const submit = (v) => { dispatch(submitMentor(v)); dispatch(pushToast({ message: 'Thanks! Your mentor application was received (demo)' })); onClose() }
  return (
    <Modal title="Become a Mentor or Portfolio Reviewer" onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="mt-name">Name</label><input id="mt-name" className="input" {...register('name', { required: 'Required' })} />{errors.name && <p className="field-error">{errors.name.message}</p>}</div>
          <div><label className="label" htmlFor="mt-email">Email</label><input id="mt-email" type="email" className="input" {...register('email', { required: 'Required', pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' } })} />{errors.email && <p className="field-error">{errors.email.message}</p>}</div>
          <div><label className="label" htmlFor="mt-disc">Discipline</label><select id="mt-disc" className="input" {...register('discipline')}><option>Design</option><option>Illustration</option><option>Photography</option><option>Videography</option></select></div>
          <div><label className="label" htmlFor="mt-years">Years of experience</label><select id="mt-years" className="input" {...register('years')}><option>3–5</option><option>5–10</option><option>10+</option></select></div>
        </div>
        <div><label className="label" htmlFor="mt-why">How would you like to help?</label><textarea id="mt-why" rows={3} className="textarea" {...register('why', { required: 'Required', minLength: { value: 20, message: 'At least 20 characters' } })} />{errors.why && <p className="field-error">{errors.why.message}</p>}</div>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">Submit</button></div>
      </form>
    </Modal>
  )
}

function HostModal({ onClose }) {
  const dispatch = useAppDispatch()
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { type: 'Apprentice (3–6 months)' } })
  const submit = (v) => { dispatch(submitHost(v)); dispatch(pushToast({ message: 'Hosting request received (demo)' })); onClose() }
  return (
    <Modal title="Host an apprentice or freelancer" onClose={onClose}>
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="ho-co">Company</label><input id="ho-co" className="input" {...register('company', { required: 'Required' })} />{errors.company && <p className="field-error">{errors.company.message}</p>}</div>
          <div><label className="label" htmlFor="ho-email">Work email</label><input id="ho-email" type="email" className="input" {...register('email', { required: 'Required', pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' } })} />{errors.email && <p className="field-error">{errors.email.message}</p>}</div>
        </div>
        <div><label className="label" htmlFor="ho-type">Looking to host</label><select id="ho-type" className="input" {...register('type')}><option>Apprentice (3–6 months)</option><option>Freelancer (project)</option></select></div>
        <div><label className="label" htmlFor="ho-role">Role & team</label><textarea id="ho-role" rows={3} className="textarea" {...register('role', { required: 'Required' })} />{errors.role && <p className="field-error">{errors.role.message}</p>}</div>
        <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button className="btn-primary">Send request</button></div>
      </form>
    </Modal>
  )
}

// ---------- Page ----------
// Measured from behance.net/resources/apprenticeship at 1280px (32px margins, 64px/800 section titles,
// 20px-radius #F9F9F9 employer panel, 50px pink step numbers, 20px-radius cards with 40/32px padding,
// 160px mentor portraits, 926px FAQ cards, 80px banner title).
export default function Apprenticeship() {
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const howRef = useRef(null)
  const me = useAppSelector((s) => s.auth.user)
  const projects = useAppSelector(selectAllProjects)
  const r = useAppSelector((s) => s.resources || {})
  const { employers, mentors, openPositions, faq } = useAppSelector(selectApprenticeship)
  const [allEmployers, setAllEmployers] = useState(false)
  const [allMentors, setAllMentors] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)
  const [modal, setModal] = useState(null)

  const myProjects = useMemo(() => projects.filter((p) => p.ownerId === ME_ID && p.status === 'published').length, [projects])
  const step1a = !!me && myProjects >= 3
  const step1b = !!me && !!r.payoutsConnected
  const step2 = !!me && (r.commissionApplications || []).length > 0
  const eligible = step1a && step1b && step2
  const app = r.apprenticeship

  const Status = ({ done, label }) => (
    <span className={`mt-4 inline-flex items-center gap-1.5 font-sans text-[13px] font-semibold ${done ? 'text-[#028901]' : 'text-[#707070]'}`}>
      {done ? <CheckCircle2 size={15} /> : <Circle size={15} />} {label}
    </span>
  )
  const StepHead = ({ n, title }) => (
    <div className="flex items-center gap-5">
      <span className="flex h-[50px] w-[50px] shrink-0 items-center justify-center rounded-full bg-[#FEF5F5] text-[20px] font-extrabold leading-[30px] tracking-[-0.72px] text-[#EB1000] dark:bg-red-500/10">{n}</span>
      <h3 className="text-[28px] font-extrabold leading-tight tracking-[-1px] text-ink sm:text-[40px] dark:text-white">{title}</h3>
    </div>
  )
  const card = 'rounded-[20px] border border-line bg-white px-8 py-10 dark:border-neutral-800 dark:bg-neutral-900'

  return (
    <div className="mx-auto max-w-[1600px] px-4 font-clean sm:px-8">
      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-[minmax(0,600px)_minmax(0,560px)] lg:justify-between">
        <div className="pt-10 lg:pb-16 lg:pt-0">
          <p className="whitespace-nowrap text-[clamp(18px,5.6vw,40px)] font-black leading-[44px] tracking-[-1.2px] text-[#EB1000] lg:text-[clamp(28px,2.9vw,40px)]">CreativeHub Creative Apprenticeship</p>
          <h1 className="mt-6 text-[44px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[64px] sm:leading-[60px] dark:text-white">Get Ready to Launch Your Creative Career</h1>
          <p className="mt-6 text-[20px] leading-[26px] tracking-[-0.6px] text-[#707070] dark:text-neutral-400">
            The CreativeHub Creative Apprenticeship places aspiring designers, photographers, and video professionals with top creative employers so they can get the real-world training and on-the-job experience they need to succeed.
          </p>
          <button onClick={() => howRef.current?.scrollIntoView({ behavior: 'smooth' })} className="mt-6 inline-flex h-8 items-center rounded-full border border-line bg-white px-5 font-sans text-[14px] font-semibold text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">Get Started</button>
        </div>
        {APPRENTICESHIP_HERO_IMAGE ? (
          <img src={APPRENTICESHIP_HERO_IMAGE} alt="Creative tools launching out of a glowing portal" className="mx-auto -mt-px max-h-[550px] w-full max-w-[550px] self-start object-contain" />
        ) : (
          <PortalArt className="mx-auto -mt-px h-[440px] w-full max-w-[450px] self-start sm:h-[550px] lg:mr-[40px]" />
        )}
      </section>

      {/* Employers */}
      <section className="mt-7 rounded-[20px] bg-canvas px-6 pb-12 pt-16 text-center dark:bg-neutral-900">
        <p className="text-[20px] font-bold leading-[30px] tracking-[-0.4px] text-[#EB1000]">Participating Employers</p>
        <h2 className="mx-auto mt-6 max-w-[956px] text-[40px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[64px] sm:leading-[60px] dark:text-white">Real-World Experience With The Best</h2>
        <div className="mx-auto mt-14 grid max-w-[1160px] grid-cols-2 items-center gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
          {(allEmployers ? employers : employers.slice(0, 10)).map((e) => (
            <div key={e.name} className="flex h-[80px] items-center justify-center rounded-lg bg-white/0 dark:rounded-xl dark:bg-white dark:px-2"><EmployerLogo e={e} /></div>
          ))}
        </div>
        <button onClick={() => setAllEmployers((v) => !v)} className="mt-8 inline-flex h-8 items-center font-sans text-[14px] font-semibold text-[#707070] hover:text-ink">{allEmployers ? 'Show less' : 'View All'}</button>
      </section>

      {/* How it works */}
      <section ref={howRef} className="scroll-mt-20 pt-[87px] text-center">
        <h2 className="text-[44px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[64px] sm:leading-[60px] dark:text-white">How It Works</h2>
        <p className="mx-auto mt-6 max-w-[1041px] text-[20px] font-medium leading-[26px] tracking-[-0.6px] text-ink dark:text-neutral-200">
          There are a few steps to take before you become eligible for the paid opportunities in the CreativeHub Creative Apprenticeship. All paid opportunities — CreativeHub Commissioned Projects and those with our employer partners — are currently available in the United States, Canada and the United Kingdom.
        </p>
      </section>

      <div className="mt-20 space-y-16">
        {/* Step 1 */}
        <section>
          <StepHead n={1} title="Get your CreativeHub profile ready" />
          <div className="mt-6 grid gap-4 border-l-2 border-dashed border-[#FBD5D5] pl-6 sm:ml-[24px] sm:pl-[44px] md:grid-cols-2">
            <div className={card}>
              <PortfolioIcon />
              <p className="mt-10 text-[20px] font-bold leading-[26px] tracking-[-0.69px]">Have 3+ projects on your profile</p>
              <p className="mt-3 text-[16px] leading-6 text-[#707070]">Present yourself like a pro by adding three projects to your CreativeHub profile. Click <Link to="/upload" className="underline hover:text-ink">“Share Work”</Link> to get started.</p>
              <Status done={step1a} label={me ? `${Math.min(myProjects, 3)} of 3 projects published` : 'Sign in to track your progress'} />
            </div>
            <div className={card}>
              <PayoutIcon />
              <p className="mt-10 text-[20px] font-bold leading-[26px] tracking-[-0.69px]">Connect a payout account</p>
              <p className="mt-3 text-[16px] leading-6 text-[#707070]">Connect a payout method to unlock sending proposals to clients and accepting payments on CreativeHub. <Link to="/info/help" className="underline hover:text-ink">Learn more</Link></p>
              <div className="flex flex-wrap items-center gap-3">
                <Status done={step1b} label={step1b ? 'Payouts connected (demo)' : 'Not connected'} />
                <button onClick={gate(() => { dispatch(togglePayouts()); dispatch(pushToast({ message: r.payoutsConnected ? 'Payouts disconnected' : 'Payouts connected (demo — no real account)' })) }, 'Sign in to connect payouts')}
                  className="mt-4 inline-flex h-7 items-center rounded-full border border-line px-3 font-sans text-[12px] font-semibold hover:border-neutral-400 dark:border-neutral-700">
                  {r.payoutsConnected ? 'Disconnect' : 'Connect (demo)'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Step 2 */}
        <section>
          <StepHead n={2} title="Work with CreativeHub" />
          <div className="mt-6 border-l-2 border-dashed border-[#FBD5D5] pl-6 sm:ml-[24px] sm:pl-[44px]">
            <div className={`${card} flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-12`}>
              <PortfolioIcon size={68} />
              <div>
                <p className="text-[20px] font-bold leading-[26px] tracking-[-0.69px]">Complete a CreativeHub Commissioned Project</p>
                <p className="mt-3 text-[16px] leading-6 text-[#707070]">Get experience working on a <Link to="/resources/commissions" className="underline hover:text-ink">real freelance job for CreativeHub</Link>. You’ll get mentorship and support along the way to help you succeed and grow professionally.</p>
                <Status done={step2} label={step2 ? 'Commission application sent' : 'No commission application yet'} />
              </div>
            </div>
          </div>
        </section>

        {/* Step 3 */}
        <section>
          <StepHead n={3} title="Unlock exclusive opportunities with creative employers" />
          <div className="mt-6 sm:ml-[70px]">
            <div className={`${card} flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-12`}>
              <span className="pt-1"><CapIcon /></span>
              <div className="min-w-0 flex-1">
                <p className="text-[20px] font-bold leading-[26px] tracking-[-0.69px]">Apply to open positions right here</p>
                <p className="mt-3 text-[16px] leading-6 text-[#707070]">The CreativeHub Creative Apprenticeship places aspiring designers in top creative workplaces to get real-world experience and launch their careers. Once you’re eligible, you’ll be able to view exclusive open positions with employers in our partner network on this page.</p>
                {eligible ? (
                  <ul className="mt-6 divide-y divide-line rounded-xl border border-line font-sans dark:divide-neutral-800 dark:border-neutral-800">
                    {openPositions.map((p) => {
                      const mine = app?.positionId === p.id
                      return (
                        <li key={p.id} className="flex flex-wrap items-center gap-3 p-4">
                          <div className="min-w-0 flex-1"><p className="text-[15px] font-bold">{p.title}</p><p className="text-[13px] text-[#707070]">{p.employer} · {p.location} · {p.pay}</p></div>
                          {mine ? (
                            <><span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#028901]"><CheckCircle2 size={14} /> Applied</span>
                              <button className="btn-ghost btn-sm" onClick={() => { dispatch(withdrawApprenticeship()); dispatch(pushToast({ message: 'Application withdrawn' })) }}>Withdraw</button></>
                          ) : (
                            <button disabled={!!app} onClick={() => { dispatch(applyApprenticeship({ positionId: p.id, title: p.title, employer: p.employer })); dispatch(pushToast({ message: `Applied to ${p.employer} (demo)` })) }} className="inline-flex h-8 items-center rounded-full bg-brand px-4 text-[13px] font-semibold text-white hover:bg-brand-dark disabled:opacity-40">Apply</button>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="mt-5 inline-flex items-center gap-2 font-sans text-[13px] font-semibold text-[#707070]"><Lock size={14} /> Complete steps 1 and 2 to unlock open positions ({[step1a, step1b, step2].filter(Boolean).length}/3 done)</p>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
      <hr className="mt-24 border-line dark:border-neutral-800" />

      {/* Mentors */}
      <section className="pt-24 text-center">
        <h2 className="text-[40px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[64px] sm:leading-[60px] dark:text-white">Become a Mentor or Portfolio Reviewer</h2>
        <p className="mx-auto mt-6 max-w-[960px] text-[20px] leading-[26px] tracking-[-0.6px] text-[#707070]">We’re seeking professionals in design, illustration, photography, and videography to mentor the next generation of creatives.</p>
        <div className="mt-8 flex items-center justify-center gap-4 font-sans">
          {r.mentorApplication ? (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-emerald-50 px-4 text-[14px] font-semibold text-emerald-700 dark:bg-emerald-500/10"><CheckCircle2 size={15} /> Mentor application received</span>
          ) : (
            <button onClick={() => setModal('mentor')} className="inline-flex h-8 items-center rounded-full border border-line bg-white px-5 text-[14px] font-semibold tracking-[-0.6px] text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">Become a Mentor</button>
          )}
          <button onClick={() => setAllMentors((v) => !v)} className="text-[14px] font-semibold text-[#707070] hover:text-ink">{allMentors ? 'Show less' : 'View All'}</button>
        </div>
        <ul className="mt-[84px] grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-6">
          {(allMentors ? mentors : mentors.slice(0, 6)).map((m) => (
            <li key={m.name} className="flex flex-col items-center">
              <Img src={m.avatar} seed={m.name} alt={`Portrait of ${m.name}`} className="h-[120px] w-[120px] rounded-full object-cover sm:h-[160px] sm:w-[160px]" />
              <p className="mt-[30px] max-w-[110px] text-[20px] font-extrabold leading-[26px] text-ink dark:text-white">{m.name}</p>
              <p className="text-[16px] leading-6 text-[#707070]">{m.company}</p>
              <p className="mt-3 max-w-[180px] text-[16px] leading-6 text-ink dark:text-neutral-200">{m.role}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Host */}
      <section className="mt-28 grid items-center gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,560px)] lg:justify-between">
        <Img src="https://picsum.photos/seed/ch-host-apprentice/1120/608" seed="host" alt="Two creatives talking at a studio table" className="aspect-[560/304] w-full rounded-[20px] object-cover" />
        <div>
          <h2 className="text-[44px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[64px] sm:leading-[60px] dark:text-white">Host a CreativeHub Creative Apprentice</h2>
          <p className="mt-6 text-[20px] font-medium leading-[29px] tracking-[-0.6px] text-[#707070]">Bring fresh talent and perspectives to your team by hosting an apprentice or freelancer, with financial support from CreativeHub.</p>
          {r.hostRequest ? (
            <span className="mt-6 inline-flex h-8 items-center gap-1.5 rounded-full bg-emerald-50 px-4 font-sans text-[14px] font-semibold text-emerald-700 dark:bg-emerald-500/10"><CheckCircle2 size={15} /> Request sent for {r.hostRequest.company}</span>
          ) : (
            <button onClick={() => setModal('host')} className="mt-6 inline-flex h-8 items-center rounded-full border border-line bg-white px-5 font-sans text-[14px] font-semibold text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white">Host an apprentice or freelancer</button>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-28 text-center">
        <h2 className="text-[44px] font-extrabold leading-none tracking-[-1.8px] text-ink sm:text-[60px] sm:leading-[60px] dark:text-white">Frequently Asked Questions</h2>
        <div className="mx-auto mt-20 max-w-[926px] space-y-3 text-left">
          {faq.map(([q, a], i) => (
            <div key={q} className={`rounded-[20px] border border-line transition-colors dark:border-neutral-800 ${openFaq === i ? 'bg-white dark:bg-neutral-900' : 'hover:bg-canvas dark:hover:bg-neutral-900'}`}>
              <button className="flex w-full items-center justify-between gap-4 px-8 py-7 text-left" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
                <span className="text-[20px] font-bold tracking-[-0.78px] text-ink sm:text-[26px] dark:text-white">{q}</span>
                <ChevronDown size={18} className={`shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && <p className="px-8 pb-8 text-[18px] leading-[27px] text-[#707070] dark:text-neutral-300">{a}</p>}
            </div>
          ))}
        </div>
        <Link to="/info/help" className="mt-6 inline-flex h-8 items-center font-sans text-[14px] font-semibold text-[#707070] hover:text-ink">View All</Link>
      </section>

      {/* Kickstart banner */}
      <section
        className="mb-14 mt-16 overflow-hidden rounded-[20px] px-6 py-16 text-center text-white sm:py-20"
        style={{ background: 'linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,.5)), radial-gradient(45% 60% at 5% 0%, #B37A14 0%, transparent 70%), radial-gradient(50% 70% at 40% 60%, #8A1236 0%, transparent 70%), radial-gradient(45% 70% at 80% 30%, #7A2C8E 0%, transparent 70%), radial-gradient(35% 50% at 100% 0%, #8E7AA8 0%, transparent 70%), #1a0612' }}
      >
        <h2 className="mx-auto max-w-[945px] text-[44px] font-extrabold leading-none tracking-[-2.4px] sm:text-[80px] sm:leading-[80px]">Kickstart Your Creative Career Journey</h2>
        <p className="mx-auto mt-9 max-w-[542px] text-[18px] leading-[30px] tracking-[-0.78px] sm:text-[20px] sm:leading-[35px]">Get the skills, mentorship, and real-world experience you need to succeed.</p>
        <Link to="/resources/commissions" className="mt-9 inline-flex h-10 items-center rounded-full border border-line bg-white px-7 pb-px font-sans text-[16px] font-semibold text-ink hover:bg-neutral-100">Browse Commissioned Projects</Link>
      </section>

      {modal === 'mentor' && <MentorModal onClose={() => setModal(null)} />}
      {modal === 'host' && <HostModal onClose={() => setModal(null)} />}
    </div>
  )
}
