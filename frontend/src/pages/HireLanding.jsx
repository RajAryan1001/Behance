import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { ArrowRight, ChevronLeft, ChevronRight, CreditCard, FileText, LayoutGrid, MapPin, Paperclip, Search, ShieldCheck, Sparkles, Video, Check } from 'lucide-react'
import Img from '../components/common/Img'
import { HireSubNav, HireFooter } from './HireBrowse'
import { selectAllUsers } from '../features/users/usersSlice'
import { openModal } from '../features/ui/uiSlice'
import useAuthGate from '../hooks/useAuthGate'
import { ALL_CATEGORIES, categoryImage } from '../data/hireBrowse'
import { selectFreelancerProfiles, selectServiceCards } from '../features/hiring/hireSelectors'
import { selectPublishedProjects } from '../features/projects/projectsSlice'

// "Freelance Hiring" landing (/hire) — measured from behance.net/hire at 1280px: 70px/600 wide hero title,
// 800×56 "I'm looking for" pill search, 4×2 grid of 265×160 category tiles, 60px/600 section titles with 20px
// blue eyebrows, 340×294 freelancer cards, 389×178 selectable step cards (2px blue border when active),
// 410px testimonial cards (20px radius, #E0EAFF border), 1200px "Sourcing" card, dark stats band, dark link footer.

const H2 = 'text-[40px] font-semibold leading-[1] tracking-[-1.8px] sm:text-[60px]'
const EYEBROW = 'text-[20px] font-semibold leading-[15px] tracking-[-0.4px] text-brand'
const btnPrimary = 'inline-flex h-10 items-center rounded-full bg-brand px-[30px] font-sans text-[16px] font-semibold text-white hover:bg-brand-dark'
const btnOutline = 'inline-flex h-10 items-center rounded-full border border-line bg-white px-7 font-sans text-[16px] font-semibold text-ink hover:border-neutral-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white'

// Keyword → category used by the "I'm looking for" matcher
const MATCH = [
  [/logo/, 'logo-design'], [/brand|identity/, 'branding-services'], [/illustrat|drawing|book/, 'illustrations'], [/web ?site|webflow|landing/, 'website-design'],
  [/\bapp\b|mobile/, 'app-design'], [/ui|ux|product design|dashboard/, 'ui-ux-design'], [/social|instagram|tiktok/, 'social-media-design'], [/packag|label/, 'packaging-design'],
  [/photo/, 'product-photography'], [/video|edit/, 'video-production-and-editing'], [/motion|animat|gif/, 'motion-graphics'], [/3d|render|blender/, '3d-illustration'],
  [/architect|interior/, 'architecture-and-interior-design'], [/poster|flyer/, 'poster-design'], [/font|type|letter/, 'fonts-and-typography'], [/fashion|textile|pattern/, 'fashion-design'], [/invitation|wedding/, 'invitation-design'], [/tattoo/, 'tattoo-design'], [/sound|music|audio/, 'sound-design'],
]

const TILES = [
  ['Graphic Design', '/hire/browse?q=Graphic%20Design', 'hire-tile-graphic'],
  ['Logo Design', '/hire/browse?category=logo-design', 'hire-tile-logo'],
  ['Branding Services', '/hire/browse?category=branding-services', 'hire-tile-branding'],
  ['Website Design', '/hire/browse?category=website-design', 'hire-tile-web'],
  ['Social Media Design', '/hire/browse?category=social-media-design', 'hire-tile-social'],
  ['Illustrations', '/hire/browse?category=illustrations', 'hire-tile-illustration'],
  ['Architecture & Interior Design', '/hire/browse?category=architecture-and-interior-design', 'hire-tile-architecture'],
  ['UI/UX Design', '/hire/browse?category=ui-ux-design', 'hire-tile-uiux'],
]

const TABS = [['All', null], ['Logo Designers', 'logo-design'], ['Brand Designers', 'branding-services'], ['Illustrators', 'illustrations'], ['UI/UX Designers', 'ui-ux-design']]

// Fictional testimonials written for this demo (not real reviews).
const STORIES = [
  ['Mira turned a messy brief into a calm, confident identity for our café. Clear process, quick replies, lovely files.', 'Juniper Café (demo client)', 'mira-solberg'],
  ['Second project with Kenji and it won’t be the last — the logo animation made our launch video feel finished.', 'Northwind Studio (demo client)', 'kenji-arata'],
  ['Amara’s illustrations gave our children’s book exactly the warmth we hoped for. Every revision was thoughtful.', 'Little Lantern Press (demo client)', 'amara-okafor'],
  ['Zoe rebuilt our marketing site in two weeks. Smooth handoff, great communication and a site our team can edit.', 'Kite Fintech (demo client)', 'zoe-chen'],
  ['Diego’s posters sold out at our festival merch stand. Bold, fast and fun to work with.', 'Saffron Sound Fest (demo client)', 'diego-alvarez'],
  ['Priya’s research changed how we designed onboarding. Practical findings and beautiful prototypes.', 'Brightside Health (demo client)', 'priya-raman'],
]

function OrbitArt({ users }) {
  const spots = [[64, 6], [86, 20], [40, 30], [88, 47], [12, 44], [94, 70], [28, 70], [60, 80], [8, 18]]
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]" aria-hidden>
      {[100, 72, 44].map((s) => <div key={s} className="absolute rounded-full border border-dashed border-[#C9D8FF] dark:border-brand/30" style={{ width: `${s}%`, height: `${s}%`, left: `${(100 - s) / 2}%`, top: `${(100 - s) / 2}%` }} />)}
      <div className="absolute left-1/2 top-1/2 h-[46%] w-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(0,87,255,0.18),transparent_70%)]" />
      <div className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white shadow-[0_8px_24px_rgba(0,87,255,0.35)]"><Search size={26} /></div>
      {users.slice(0, spots.length).map((u, i) => (
        <Img key={u.id} src={u.avatar} seed={u.name} alt="" className="absolute h-[13%] w-[13%] rounded-full border-[3px] border-white object-cover shadow-md" style={{ left: `${spots[i][0] - 6}%`, top: `${spots[i][1] - 6}%` }} />
      ))}
    </div>
  )
}

function FreelancerTile({ f, u }) {
  const dispatch = useAppDispatch()
  const gate = useAuthGate()
  const first = u.name.split(' ')[0]
  const imgs = f.work.slice(0, 3)
  return (
    <article className="flex w-[300px] shrink-0 snap-start flex-col rounded-[6px] border border-line bg-white sm:w-[340px] dark:border-neutral-800 dark:bg-neutral-900" aria-label={u.name}>
      <div className="grid grid-cols-3 gap-[2px] p-[6px] pb-0">{imgs.map((w, i) => <Img key={i} src={w.src} seed={`${u.name}-t${i}`} alt="" className="aspect-[108/85] w-full object-cover" />)}</div>
      <div className="-mt-[31px] flex flex-col items-center px-[18px] pb-[22px] text-center">
        <Link to={`/profile/${u.username}`} className="relative">
          <Img src={u.avatar} seed={u.name} alt={u.name} className="h-[60px] w-[60px] rounded-full border-[3px] border-white object-cover dark:border-neutral-900" />
          {u.pro && <span className="absolute -bottom-1 left-1/2 inline-flex h-[16px] -translate-x-1/2 items-center rounded-[5px] bg-brand px-[5px] font-wide text-[8px] font-bold text-white">PRO</span>}
        </Link>
        <Link to={`/profile/${u.username}`} className="mt-2 text-[18px] font-semibold leading-[23px] hover:underline">{u.name}</Link>
        <p className="mt-1 flex items-center gap-1 text-[14px] leading-[18px] text-[#707070]"><MapPin size={13} /> {f.country}{f.jobsCompleted > 60 && <><span aria-hidden>•</span><span className="text-[#058900]">Responds quickly</span></>}</p>
        <div className="mt-3 flex items-center gap-2">
          {f.recommended > 70 && <span className="inline-flex h-[33px] items-center gap-1 rounded-full bg-brand-soft px-[10px] text-[13px] font-semibold text-brand"><Sparkles size={13} /> Featured</span>}
          <span className="inline-flex h-[33px] items-center rounded-full bg-brand-soft px-[10px] text-[13px] font-semibold text-brand">{f.jobsCompleted} Jobs Completed</span>
        </div>
        <button onClick={gate(() => dispatch(openModal({ type: 'hire', props: { userId: u.id } })), 'Sign in to hire creatives')} className="mt-[14px] inline-flex h-8 w-full items-center justify-center rounded-full border border-line px-5 text-[14px] font-semibold hover:border-neutral-400 dark:border-neutral-700">Hire {first}</button>
      </div>
    </article>
  )
}

// Original mock screens illustrating each step (demo data, no real product screenshots)
function StepMock({ step, users }) {
  const [a, b, c] = users
  const frame = 'overflow-hidden rounded-[14px] border border-[#E0EAFF] bg-white text-left shadow-[0_8px_40px_rgba(0,87,255,0.08)] dark:border-neutral-800 dark:bg-neutral-900'
  if (step === 0) return (
    <div className={`${frame} grid md:grid-cols-[230px_1fr]`}>
      <aside className="border-b border-line p-5 text-[12px] md:border-b-0 md:border-r dark:border-neutral-800">
        <p className="font-semibold">Project Brief</p>
        <p className="mt-2 leading-5 text-[#707070]">Mobile app designs for a pet-care startup: onboarding, home and booking screens in our brand style.</p>
        <p className="mt-3 font-semibold">Budget</p><p className="text-[#707070]">US$ 3,000 · 4 weeks</p>
        <div className="mt-3 flex gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className="h-8 w-8 rounded bg-gradient-to-br from-brand/30 to-fuchsia-300/40" />)}</div>
      </aside>
      <div className="p-5">
        <p className="font-wide text-[18px] font-semibold">Mobile App Designs</p>
        <p className="mt-1 text-[12px] text-[#707070]">3 recommended candidates</p>
        {[[a, 'Recommended', 'Send Brief'], [b, 'Contacted', 'View Messages'], [c, 'Saved', 'View Messages']].map(([u, tag, cta]) => u && (
          <div key={u.id} className="mt-4 flex items-center gap-3 border-t border-line pt-4 dark:border-neutral-800">
            <Img src={u.avatar} seed={u.name} alt="" className="h-11 w-11 rounded-full object-cover" />
            <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold">{u.name}</p><p className="text-[11px] text-[#707070]">{u.location} · <span className="text-brand">{tag}</span></p></div>
            <div className="hidden gap-1 sm:flex">{[0, 1, 2].map((i) => <Img key={i} src={`https://picsum.photos/seed/mock-${u.username}-${i}/120/90`} seed={`${u.name}${i}`} alt="" className="h-11 w-14 rounded object-cover" />)}</div>
            <span className="rounded-full bg-brand px-3 py-1 text-[11px] font-semibold text-white">{cta}</span>
          </div>
        ))}
      </div>
    </div>
  )
  if (step === 1) return (
    <div className={`${frame} p-5`}>
      <div className="flex items-center gap-3 border-b border-line pb-4 dark:border-neutral-800">
        <Img src={a?.avatar} seed={a?.name} alt="" className="h-10 w-10 rounded-full object-cover" />
        <div className="flex-1"><p className="text-[14px] font-semibold">{a?.name}</p><p className="text-[11px] text-[#058900]">Online</p></div>
        <span className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-[12px] font-semibold dark:border-neutral-700"><Video size={14} /> Join video call</span>
      </div>
      <div className="space-y-3 py-5 text-[13px]">
        <p className="max-w-[70%] rounded-2xl rounded-bl-sm bg-neutral-100 px-4 py-2 dark:bg-neutral-800">Hi! I read your brief — could you share your current brand colours?</p>
        <p className="ml-auto max-w-[70%] rounded-2xl rounded-br-sm bg-brand px-4 py-2 text-white">Sure, here’s our guide. Can we talk through the booking flow tomorrow?</p>
        <p className="ml-auto flex w-fit items-center gap-2 rounded-xl border border-line px-3 py-2 dark:border-neutral-700"><Paperclip size={14} /> brand-guide.pdf <span className="text-[#707070]">· 2.4 MB</span></p>
        <p className="max-w-[70%] rounded-2xl rounded-bl-sm bg-neutral-100 px-4 py-2 dark:bg-neutral-800">Perfect. Sending a calendar invite for 10:00 ✨</p>
      </div>
    </div>
  )
  return (
    <div className={`${frame} grid gap-0 md:grid-cols-[1fr_300px]`}>
      <div className="p-6">
        <p className="font-wide text-[18px] font-semibold">Milestones</p>
        {[['Concepts & moodboard', 'US$ 900', true], ['Final screens', 'US$ 1,500', true], ['Handoff & files', 'US$ 600', false]].map(([t, amt, paid]) => (
          <div key={t} className="mt-4 flex items-center gap-3 border-t border-line pt-4 text-[13px] dark:border-neutral-800">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full ${paid ? 'bg-[#058900] text-white' : 'border border-line dark:border-neutral-700'}`}>{paid && <Check size={14} />}</span>
            <span className="flex-1 font-semibold">{t}</span><span className="text-[#707070]">{amt}</span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${paid ? 'bg-emerald-50 text-[#058900] dark:bg-emerald-500/10' : 'bg-brand-soft text-brand'}`}>{paid ? 'Paid' : 'Due'}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-line bg-brand-soft/60 p-6 text-[13px] md:border-l md:border-t-0 dark:border-neutral-800 dark:bg-neutral-800/40">
        <p className="font-semibold">Pay milestone</p>
        <p className="mt-1 font-wide text-[28px] font-semibold">US$ 600</p>
        <p className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"><CreditCard size={16} /> Card on file (demo)</p>
        <span className="mt-4 flex h-9 items-center justify-center rounded-full bg-brand font-semibold text-white">Pay securely</span>
        <p className="mt-3 flex items-center gap-1 text-[11px] text-[#707070]"><ShieldCheck size={13} /> Payments are simulated in this demo</p>
      </div>
    </div>
  )
}

export default function HireLanding() {
  const navigate = useNavigate()
  const users = useAppSelector(selectAllUsers)
  const byUsername = useMemo(() => Object.fromEntries(users.map((u) => [u.username, u])), [users])
  const byId = useMemo(() => Object.fromEntries(users.map((u) => [u.id, u])), [users])
  const profiles = useAppSelector(selectFreelancerProfiles)
  const projectCount = useAppSelector((s) => selectPublishedProjects(s).length)
  const serviceCount = useAppSelector((s) => selectServiceCards(s).length)
  const [q, setQ] = useState('')
  const [tab, setTab] = useState(0)
  const [step, setStep] = useState(0)
  const rowRef = useRef(null)
  const storyRef = useRef(null)

  const featured = useMemo(() => {
    const cat = TABS[tab][1]
    return profiles.filter((f) => byId[f.userId] && (!cat || f.categories.includes(cat))).sort((a, b) => b.jobsCompleted - a.jobsCompleted).slice(0, 12)
  }, [profiles, tab, byId])
  const orbitUsers = useMemo(() => profiles.slice(0, 9).map((f) => byId[f.userId]).filter(Boolean), [profiles, byId])
  const mockUsers = useMemo(() => ['noah-fischer', 'zoe-chen', 'priya-raman'].map((n) => byUsername[n]), [byUsername])

  const match = (e) => {
    e.preventDefault()
    const text = q.trim().toLowerCase()
    if (!text) return navigate('/hire/browse')
    const hit = MATCH.find(([re]) => re.test(text))
    const named = !hit && ALL_CATEGORIES.find((c) => text.includes(c.name.toLowerCase()))
    const cat = hit?.[1] || named?.slug
    navigate(cat ? `/hire/browse?category=${cat}` : `/hire/browse?q=${encodeURIComponent(q.trim())}`)
  }
  const scroll = (ref, d) => ref.current?.scrollBy({ left: d * 700, behavior: 'smooth' })
  const Buttons = ({ light }) => (
    <div className="mt-10 flex flex-wrap justify-center gap-3">
      <Link to="/hire/jobs" className={light ? 'inline-flex h-10 items-center rounded-full bg-white px-[30px] font-sans text-[16px] font-semibold text-ink hover:bg-neutral-100' : btnPrimary}>Get Started</Link>
      <Link to="/hire/browse" className={light ? 'inline-flex h-10 items-center rounded-full border border-white/70 px-7 font-sans text-[16px] font-semibold text-white hover:bg-white/10' : btnOutline}>Browse Freelancers</Link>
    </div>
  )

  return (
    <div className="bg-[#F9F9F9] font-wide dark:bg-neutral-950">
      <HireSubNav active="info" />

      {/* Hero */}
      <section className="bg-[linear-gradient(rgba(245,248,255,0.7),#F9F9F9)] px-4 pb-10 pt-[50px] text-center dark:bg-none">
        <h1 className="mx-auto max-w-[1060px] text-[40px] font-semibold leading-[1] tracking-[-2.1px] sm:text-[70px] sm:leading-[68px]">Hire The World’s Best Freelancers on CreativeHub</h1>
        <p className="mt-6 font-sans text-[18px] leading-6 tracking-[-0.54px]">Skip the search. Describe what you need and get instant matches from our creators.</p>
        <form onSubmit={match} role="search" className="mx-auto mt-10 flex h-14 max-w-[800px] items-center gap-2 rounded-full border border-[#E0EAFF] bg-white px-2 font-sans shadow-[0_1px_15px_rgba(0,87,255,0.05)] dark:border-neutral-800 dark:bg-neutral-900">
          <label htmlFor="hire-match" className="hidden h-[39px] shrink-0 items-center rounded-[32px_8px_8px_32px] bg-[#EBF1FF] pl-4 pr-3 text-[16px] text-brand sm:flex dark:bg-brand/15">I'm looking for</label>
          <input id="hire-match" value={q} onChange={(e) => setQ(e.target.value)} placeholder="an illustrator for my pet food company, budget of $800" aria-label="Describe who you're looking for" className="h-full min-w-0 flex-1 bg-transparent pl-2 text-[16px] text-brand outline-none placeholder:text-brand/60" />
          <button aria-label="Find matches" className="flex h-[39px] w-[39px] shrink-0 items-center justify-center rounded-full bg-[#C9D8FF] text-white hover:bg-brand"><ArrowRight size={20} /></button>
        </form>
        <p className="mt-10 font-sans text-[13px]">By using CreativeHub, you are agreeing to the <Link to="/info/terms" className="underline">Terms of Use</Link> and <Link to="/info/privacy" className="underline">Privacy Policy</Link></p>
        <div className="mx-auto mt-10 grid max-w-[1120px] grid-cols-2 gap-[20px] sm:grid-cols-4">
          {TILES.map(([name, to, seed]) => (
            <Link key={name} to={to} className="group relative flex h-[110px] items-center justify-center overflow-hidden rounded-[8px] px-4 sm:h-[160px] sm:px-8">
              <Img src={categoryImage(seed)} seed={seed} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <span className="absolute inset-0 bg-[linear-gradient(rgba(25,25,25,0.4)_0%,rgba(1,14,39,0.8)_100%)]" />
              <span className="relative text-[15px] font-semibold leading-[21.6px] text-white sm:text-[18px]">{name}</span>
            </Link>
          ))}
        </div>
        <Link to="/hire/browse" className={`${btnOutline} mt-8`}>Browse All Categories</Link>
      </section>

      {/* Why hire */}
      <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-4 py-20 sm:px-8 lg:grid-cols-[minmax(0,775px)_1fr]">
        <div>
          <h2 className={H2}>Why hire on CreativeHub?</h2>
          <p className="mt-7 text-[18px] leading-6 tracking-[-0.54px]">Hiring freelance talent on CreativeHub is seamless and secure.</p>
          <ul className="mt-12 space-y-9">
            {[
              [Sparkles, 'Access to great creators', `Get matched from a pool of ${profiles.length} demo creators across ${ALL_CATEGORIES.length} categories`],
              [LayoutGrid, 'All the right tools in one place', 'Start conversations, share files, and plan calls with candidates'],
              [ShieldCheck, 'Secure payments', 'Pay by milestone on CreativeHub (simulated in this demo)'],
              ['PRO', 'No platform fee with CreativeHub Pro', 'Platform fees are waived for freelancers with CreativeHub Pro'],
            ].map(([Icon, t, d]) => (
              <li key={t} className="flex gap-6">
                {Icon === 'PRO' ? <span className="mt-[-2px] inline-flex h-[18px] items-center rounded-[6px] bg-brand px-[6px] text-[9px] font-bold text-white">PRO</span> : <Icon size={20} className="shrink-0 text-brand" />}
                <div><p className="text-[15px] font-semibold leading-[15px] tracking-[-0.3px]">{t}</p><p className="mt-2 text-[15px] leading-[21px] tracking-[-0.3px] text-[#707070]">{d}</p></div>
              </li>
            ))}
          </ul>
          <div className="[&>div]:justify-start"><Buttons /></div>
        </div>
        <OrbitArt users={orbitUsers} />
      </section>

      {/* Our freelancers */}
      <section className="border-t border-line px-4 pb-20 pt-16 sm:px-8 dark:border-neutral-800">
        <p className={EYEBROW}>Our Freelancers</p>
        <h2 className={`${H2} mt-4 max-w-[1090px]`}>Hire top freelancers hand-selected by the CreativeHub team.</h2>
        <div className="mt-12 flex items-center gap-4 border-b border-line font-sans dark:border-neutral-800">
          <div role="tablist" aria-label="Freelancer type" className="scrollbar-none flex flex-1 gap-6 overflow-x-auto">
            {TABS.map(([label], i) => (
              <button key={label} role="tab" aria-selected={tab === i} onClick={() => { setTab(i); rowRef.current?.scrollTo({ left: 0 }) }} className={`relative shrink-0 whitespace-nowrap pb-3 text-[14px] font-semibold ${tab === i ? 'text-ink after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-ink dark:text-white dark:after:bg-white' : 'text-[#707070] hover:text-ink'}`}>{label}</button>
            ))}
          </div>
          <div className="flex gap-1 pb-2">
            <button onClick={() => scroll(rowRef, -1)} aria-label="Previous freelancers" className="icon-btn"><ChevronLeft size={18} /></button>
            <button onClick={() => scroll(rowRef, 1)} aria-label="Next freelancers" className="icon-btn"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div ref={rowRef} className="scrollbar-none mt-6 flex snap-x gap-5 overflow-x-auto pb-2 font-sans">
          {featured.map((f) => <FreelancerTile key={f.userId} f={f} u={byId[f.userId]} />)}
        </div>
        <Buttons />
      </section>

      {/* How it works */}
      <section className="bg-brand-soft/60 px-4 py-20 text-center sm:px-8 dark:bg-neutral-900">
        <p className={EYEBROW}>How it works</p>
        <h2 className={`${H2} mt-6`}>Hiring on CreativeHub<br />is easy &amp; secure.</h2>
        <div role="tablist" aria-label="Hiring steps" className="mx-auto mt-14 grid max-w-[1200px] gap-4 text-left md:grid-cols-3">
          {[
            ['1. Review recommendations', 'Share your requirements with recommended freelancers, and review their proposals.', FileText],
            ['2. Hire & collaborate', 'Start conversations, share files, and plan calls to discuss your job details.', LayoutGrid],
            ['3. Pay securely on platform', 'Pay seamlessly by milestone on CreativeHub — simulated in this demo.', CreditCard],
          ].map(([t, d, Icon], i) => (
            <button key={t} role="tab" aria-selected={step === i} onClick={() => setStep(i)}
              className={`rounded-[10px] bg-white p-7 transition-shadow dark:bg-neutral-950 ${step === i ? 'border-2 border-brand shadow-[0_1px_20px_rgba(0,87,255,0.2)]' : 'border-2 border-transparent hover:shadow-md'}`}>
              <Icon size={30} className="mx-auto text-brand md:mx-0" />
              <p className={`mt-6 text-[15px] font-semibold leading-[15px] tracking-[-0.3px] ${step === i ? 'text-brand' : 'text-ink dark:text-white'}`}>{t}</p>
              <p className="mt-[10px] text-[15px] leading-[21px] tracking-[-0.3px] text-ink dark:text-neutral-300">{d}</p>
            </button>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-[1200px] font-sans" role="tabpanel" aria-label={`Step ${step + 1} preview`}><StepMock step={step} users={mockUsers} /></div>
        <Buttons />
      </section>

      {/* Success stories */}
      <section className="px-4 py-20 sm:px-8">
        <p className={EYEBROW}>Success Stories</p>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className={H2}>See what clients are saying.</h2>
            <p className="mt-6 text-[18px] leading-6 tracking-[-0.54px]">Stories from demo clients about working with CreativeHub creators.</p>
          </div>
          <div className="flex gap-1">
            <button onClick={() => scroll(storyRef, -1)} aria-label="Previous stories" className="icon-btn"><ChevronLeft size={18} /></button>
            <button onClick={() => scroll(storyRef, 1)} aria-label="Next stories" className="icon-btn"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div ref={storyRef} className="scrollbar-none mt-10 flex snap-x gap-5 overflow-x-auto pb-2">
          {STORIES.map(([quote, client, username]) => {
            const u = byUsername[username]
            return (
              <figure key={client} className="flex min-h-[300px] w-[300px] shrink-0 snap-start flex-col justify-between rounded-[20px] border border-[#E0EAFF] bg-white px-10 py-8 sm:min-h-[359px] sm:w-[410px] dark:border-neutral-800 dark:bg-neutral-900">
                <blockquote className="text-[18px] leading-[26px]">{quote}</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 font-sans">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft text-[13px] font-bold text-brand">{client.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
                  <span><span className="block text-[15px] font-semibold">{client}</span>{u && <Link to={`/profile/${u.username}`} className="text-[13px] text-[#707070] hover:underline">worked with {u.name}</Link>}</span>
                </figcaption>
              </figure>
            )
          })}
        </div>
        <Buttons />
      </section>

      {/* Sourcing */}
      <section className="px-4 pb-20 sm:px-8">
        <div className="mx-auto max-w-[1200px] rounded-[20px] border border-[#E0EAFF] bg-white px-10 py-20 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <h2 className={`${H2} mx-auto max-w-[560px]`}>Sourcing for your company?</h2>
          <p className="mx-auto mt-7 max-w-[660px] text-[18px] leading-6 tracking-[-0.54px]">We’ll help you find the perfect freelancer with hand-picked recommendations.</p>
          <Link to="/info/contact" className={`${btnPrimary} mt-12 text-[18px]`}>Contact Us</Link>
        </div>
      </section>

      {/* Hire confidently */}
      <section className="relative overflow-hidden px-4 py-[90px] text-center text-white sm:px-10">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(rgba(25,25,25,0.55),rgba(0,0,0,0.55)), radial-gradient(60% 80% at 75% 40%, #C1572B 0%, transparent 60%), radial-gradient(50% 70% at 20% 80%, #3B2A8C 0%, transparent 65%), radial-gradient(40% 60% at 55% 10%, #E8A25B 0%, transparent 60%), #120d18' }} aria-hidden />
        <div className="relative">
          <p className="text-[20px] font-semibold leading-[15px] tracking-[-0.4px]">Hire confidently</p>
          <h2 className={`${H2} mx-auto mt-6 max-w-[824px]`}>Tap into a growing creative community.</h2>
          <div className="mx-auto mt-14 grid max-w-[1185px] gap-5 md:grid-cols-3">
            {[
              [`${profiles.length}`, 'Demo creators available for hire right now'],
              [`${projectCount}+`, 'Projects to explore in the CreativeHub gallery'],
              [`${serviceCount}`, 'Fixed-scope services you can book in a few clicks'],
            ].map(([n, d]) => (
              <div key={d} className="rounded-[30px] bg-[rgba(80,80,80,0.5)] px-[30px] pb-[30px] pt-5 backdrop-blur-sm">
                <p className="text-[30px] font-semibold leading-[39px]">{n}</p>
                <p className="mx-auto mt-1 max-w-[315px] text-[15px] leading-[19.5px]">{d}</p>
              </div>
            ))}
          </div>
          <Buttons light />
        </div>
      </section>

      <HireFooter dark />
    </div>
  )
}
