import { useAppDispatch } from '../../app/hooks'
import { Copy, Mail, Link2, Twitter, Facebook, Linkedin } from 'lucide-react'
import Modal from '../common/Modal'
import { pushToast } from '../../features/ui/uiSlice'

export default function ShareModal({ url, title, onClose }) {
  const dispatch = useAppDispatch()
  const full = url.startsWith('http') ? url : window.location.origin + url
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full)
    } catch {
      /* clipboard may be blocked; still show the link */
    }
    dispatch(pushToast({ message: 'Link copied to clipboard' }))
  }
  const enc = encodeURIComponent
  const targets = [
    { label: 'X / Twitter', icon: Twitter, href: `https://twitter.com/intent/tweet?url=${enc(full)}&text=${enc(title)}` },
    { label: 'Facebook', icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${enc(full)}` },
    { label: 'LinkedIn', icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(full)}` },
    { label: 'Email', icon: Mail, href: `mailto:?subject=${enc(title)}&body=${enc(full)}` },
  ]
  return (
    <Modal title="Share" onClose={onClose}>
      <p className="mb-4 text-sm text-ink-soft line-clamp-1">{title}</p>
      <div className="grid grid-cols-4 gap-3">
        {targets.map(({ label, icon: Icon, href }) => (
          <a key={label} href={href} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-2 rounded-xl p-3 text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800"><Icon size={20} /></span>
            {label}
          </a>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-2 rounded-lg border border-line p-1.5 pl-3 dark:border-neutral-700">
        <Link2 size={16} className="text-ink-mute shrink-0" />
        <input readOnly value={full} className="flex-1 bg-transparent text-sm outline-none" onFocus={(e) => e.target.select()} />
        <button className="btn-primary btn-sm" onClick={copy}><Copy size={14} /> Copy</button>
      </div>
    </Modal>
  )
}
