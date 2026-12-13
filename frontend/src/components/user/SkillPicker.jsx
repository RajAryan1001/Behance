import { useState } from 'react'
import { X } from 'lucide-react'

const COMMON = ['Branding', 'UI/UX', 'Illustration', 'Photography', 'Motion Graphics', '3D Art', 'Typography', 'Web Design', 'Packaging', 'Animation', 'Architecture', 'Fashion', 'Product Design', 'Advertising']

export default function SkillPicker({ value = [], onChange, max = 8 }) {
  const [input, setInput] = useState('')
  const add = (s) => {
    const t = s.trim()
    if (!t || value.includes(t) || value.length >= max) return
    onChange([...value, t])
    setInput('')
  }
  return (
    <div>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-neutral-300 p-1.5 focus-within:border-brand dark:border-neutral-700">
        {value.map((s) => (
          <span key={s} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 py-1 pl-2.5 pr-1 text-xs font-semibold dark:bg-neutral-800">
            {s}
            <button type="button" onClick={() => onChange(value.filter((x) => x !== s))} className="rounded-full p-0.5 hover:bg-neutral-200 dark:hover:bg-neutral-700" aria-label={`Remove ${s}`}><X size={12} /></button>
          </span>
        ))}
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input) } }}
          className="min-w-[120px] flex-1 bg-transparent px-1 text-sm outline-none" placeholder={value.length >= max ? `Max ${max}` : 'Type and press Enter'} disabled={value.length >= max} />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {COMMON.filter((s) => !value.includes(s)).slice(0, 10).map((s) => (
          <button type="button" key={s} className="chip h-7 text-xs" onClick={() => add(s)}>+ {s}</button>
        ))}
      </div>
    </div>
  )
}
