import { useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import Modal from '../common/Modal'
import { pushToast, updateSettings } from '../../features/ui/uiSlice'

export default function CookiesModal({ onClose }) {
  const dispatch = useAppDispatch()
  const current = useAppSelector((s) => s.ui.settings.cookies) || { analytics: false, advertising: false }
  const [prefs, setPrefs] = useState(current)
  const save = (p) => {
    dispatch(updateSettings({ cookies: p }))
    dispatch(pushToast({ message: 'Cookie preferences saved' }))
    onClose()
  }
  const Row = ({ k, title, desc, locked }) => (
    <label className="flex items-start justify-between gap-4 border-b border-line py-4 last:border-0 dark:border-neutral-800">
      <span><span className="block text-sm font-semibold">{title}</span><span className="text-xs text-ink-soft">{desc}</span></span>
      <input type="checkbox" className="mt-1 h-4 w-4 accent-brand" checked={locked || !!prefs[k]} disabled={locked} onChange={(e) => setPrefs((p) => ({ ...p, [k]: e.target.checked }))} />
    </label>
  )
  return (
    <Modal title="Cookie preferences" onClose={onClose}>
      <p className="text-sm text-ink-soft">CreativeHub is a demo and sets no tracking cookies. These choices are stored in your browser only.</p>
      <div className="mt-3">
        <Row k="necessary" title="Strictly necessary" desc="Keeps your demo session and settings in LocalStorage." locked />
        <Row k="analytics" title="Analytics" desc="Would help us understand how the site is used." />
        <Row k="advertising" title="Advertising" desc="Would personalise promotions like CreativeHub Pro." />
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button className="btn-ghost" onClick={() => save({ analytics: false, advertising: false })}>Reject all</button>
        <button className="btn-outline" onClick={() => save(prefs)}>Save choices</button>
        <button className="btn-primary" onClick={() => save({ analytics: true, advertising: true })}>Accept all</button>
      </div>
    </Modal>
  )
}
