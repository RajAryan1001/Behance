import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { Smartphone, Mail, FileQuestion } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import DemoBadge from '../components/common/DemoBadge'
import { openModal, pushToast, updateSettings } from '../features/ui/uiSlice'
import { commitSearch } from '../features/search/searchSlice'

const P = ({ children }) => <p className="mt-4 leading-7 text-ink-soft dark:text-neutral-300">{children}</p>

function Contact() {
  const dispatch = useAppDispatch()
  const [f, setF] = useState({ name: '', email: '', topic: 'General question', message: '' })
  const [sent, setSent] = useState(false)
  const ok = f.name.trim() && /\S+@\S+\.\S+/.test(f.email) && f.message.trim().length >= 10
  if (sent) return <P>Thanks, {f.name.split(' ')[0]}! In a real product our team would reply to {f.email}. <button className="font-semibold text-brand hover:underline" onClick={() => setSent(false)}>Send another</button></P>
  return (
    <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); if (!ok) return; setSent(true); dispatch(pushToast({ message: 'Message sent (demo)' })) }}>
      <div className="grid gap-4 sm:grid-cols-2">
        <input className="input" placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Name" />
        <input className="input" placeholder="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-label="Email" />
      </div>
      <select className="input" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} aria-label="Topic"><option>General question</option><option>Account</option><option>Report a project</option><option>Hiring</option></select>
      <textarea className="textarea" rows={5} placeholder="How can we help? (10+ characters)" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} aria-label="Message" />
      <button className="btn-primary" disabled={!ok}><Mail size={16} /> Send message</button>
    </form>
  )
}

function PrivacyChoices() {
  const dispatch = useAppDispatch()
  const optOut = useAppSelector((s) => s.ui.settings.optOutSale)
  return (
    <>
      <P>CreativeHub never sells or shares personal information — everything stays in your browser. You can still record your preference:</P>
      <label className="mt-4 flex items-center gap-3 font-semibold">
        <input type="checkbox" className="h-4 w-4 accent-brand" checked={!!optOut} onChange={(e) => { dispatch(updateSettings({ optOutSale: e.target.checked })); dispatch(pushToast({ message: 'Preference saved' })) }} />
        Do not sell or share my personal information
      </label>
      <button className="btn-outline mt-6" onClick={() => dispatch(openModal({ type: 'cookies' }))}>Cookie preferences</button>
    </>
  )
}

function PopularSearches() {
  const dispatch = useAppDispatch()
  const terms = ['logo design', 'branding', 'poster', 'mobile app', 'illustration', 'packaging', 'typography', '3d render', 'portrait', 'website', 'motion', 'architecture']
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {terms.map((t) => <Link key={t} to={`/search?q=${encodeURIComponent(t)}`} onClick={() => dispatch(commitSearch(t))} className="chip">{t}</Link>)}
    </div>
  )
}

const PAGES = {
  hiring: { title: 'Freelance Hiring on CreativeHub', body: <><P><b>1. Find creatives.</b> Browse freelancers by category, location and tools, and look through their work before reaching out.</P><P><b>2. Send an inquiry or book a service.</b> Describe your project, budget and timeline — or pick a fixed-scope service with clear deliverables.</P><P><b>3. Post a job.</b> Let creatives come to you: post a freelance or full-time role and review applications from your dashboard.</P><P>Demo only: inquiries, bookings and payments are simulated and stored in your browser.</P><div className="mt-6 flex flex-wrap gap-3"><Link to="/hire/browse" className="btn-primary">Browse freelancers</Link><Link to="/hire/jobs" className="btn-outline">Post a job</Link></div></> },
  about: { title: 'About CreativeHub', body: <><P>CreativeHub is a place for creatives to showcase work, discover inspiration and get hired. This version is a frontend-only demo built with React and Redux Toolkit.</P><P>Everything — projects, profiles, moodboards, messages — runs locally in your browser.</P><Link to="/discover" className="btn-primary mt-6">Explore projects</Link></> },
  app: { title: 'Download the App', body: <><P>A native CreativeHub app isn’t part of this demo. The web app is fully responsive — add it to your home screen from your mobile browser.</P><div className="mt-6 flex items-center gap-3 rounded-xl bg-neutral-100 p-4 dark:bg-neutral-800"><Smartphone /> <span className="text-sm">Tip: open this site on your phone and use “Add to Home Screen”.</span></div></> },
  blog: { title: 'Blog', body: <>{[['Behind the grid: how we curate Best of CreativeHub', '/best-of-behance'], ['5 portfolio tips that get you hired', '/jobs'], ['Moodboards 101: collecting inspiration', '/moodboards'], ['Spotlight: Branding projects we loved this month', '/fields/branding']].map(([t, to]) => <Link key={t} to={to} className="card mt-4 block p-5 hover:shadow-pop"><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-ink-soft">Read more →</p></Link>)}</> },
  careers: { title: 'Careers', body: <><P>We’re not hiring for this demo product — but plenty of studios are.</P><Link to="/jobs" className="btn-primary mt-6">Browse creative jobs</Link></> },
  help: { title: 'Help Center', body: <><P><b>How do I sign in?</b> Use “Continue with demo account” or any email — nothing is verified.</P><P><b>Where is my data?</b> In your browser’s LocalStorage. Reset it from Settings → Account & Data.</P><P><b>How do I publish?</b> Click Share Work, add images, choose a field and press Publish.</P><Link to="/info/contact" className="btn-outline mt-6">Contact us</Link></> },
  contact: { title: 'Contact Us', body: <Contact /> },
  'popular-searches': { title: 'Popular Search Terms', body: <PopularSearches /> },
  terms: { title: 'Terms of Use', body: <><P>This is a demonstration project. Content and accounts are fictional and stored locally. Don’t upload anything you don’t have rights to share.</P><P>Demo images are provided by picsum.photos and pravatar.cc.</P></> },
  privacy: { title: 'Privacy', body: <><P>Your profile, uploads and activity are stored by the CreativeHub API (MongoDB). Only your theme and display preferences are kept in this browser.</P><Link to="/info/privacy-choices" className="btn-outline mt-6">Privacy choices</Link></> },
  community: { title: 'Community Guidelines', body: <><P>Share your own work, credit collaborators, give thoughtful feedback, and be kind in comments and messages.</P><Link to="/discover" className="btn-outline mt-6">See the community’s work</Link></> },
  'privacy-choices': { title: 'Your Privacy Choices', body: <PrivacyChoices /> },
}

export default function Info() {
  const { slug } = useParams()
  const page = PAGES[slug]
  if (!page) return <EmptyState icon={FileQuestion} title="Page not found" action={<Link to="/" className="btn-primary">Back to Explore</Link>} />
  return (
    <div className="container-x max-w-3xl py-14">
      <h1 className="flex items-center gap-3 font-wide text-4xl font-semibold tracking-[-0.03em]">{page.title} <DemoBadge /></h1>
      {page.body}
    </div>
  )
}
