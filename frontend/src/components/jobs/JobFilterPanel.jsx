import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { FIELDS } from '../../data/fields'

const WORKPLACES = ['Remote', 'Hybrid', 'On-site']

// Right side panel (420px) like the reference: Filter type checkboxes, count, Apply / Reset Filters.
export default function JobFilterPanel({ initial, onApply, onClose }) {
  const [types, setTypes] = useState(initial.type === 'all' ? [] : [initial.type])
  const [workplaces, setWorkplaces] = useState(initial.workplaces)
  const [fields, setFields] = useState(initial.fields)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev }
  }, [onClose])

  const toggle = (setter) => (v) => setter((arr) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]))
  const total = 2 + WORKPLACES.length + FIELDS.length
  const selected = types.length + workplaces.length + fields.length
  const apply = () => onApply({ type: types.length === 1 ? types[0] : 'all', workplaces, fields })

  const Box = ({ checked, onChange, label }) => (
    <label className="flex cursor-pointer items-center gap-3 py-2 text-[15px]">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-[18px] w-[18px] rounded accent-brand" />
      {label}
    </label>
  )

  return createPortal(
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Filter jobs">
      <div className="absolute inset-0 bg-black/40 animate-fadeIn" onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-[420px] max-w-full flex-col bg-white shadow-pop animate-slideUp dark:bg-neutral-900">
        <div className="flex items-center justify-between px-8 pb-4 pt-7">
          <h2 className="text-[22px] font-bold">Filter</h2>
          <button className="icon-btn -mr-2" onClick={onClose} aria-label="Close filters"><X size={22} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-8">
          <h3 className="mb-1 mt-2 text-[15px] font-bold">Filter type</h3>
          <Box checked={types.includes('freelance')} onChange={() => toggle(setTypes)('freelance')} label="Freelance" />
          <Box checked={types.includes('full-time')} onChange={() => toggle(setTypes)('full-time')} label="Full-Time" />
          <h3 className="mb-1 mt-6 text-[15px] font-bold">Workplace</h3>
          {WORKPLACES.map((w) => <Box key={w} checked={workplaces.includes(w)} onChange={() => toggle(setWorkplaces)(w)} label={w} />)}
          <h3 className="mb-1 mt-6 text-[15px] font-bold">Creative field</h3>
          {FIELDS.map((f) => <Box key={f.slug} checked={fields.includes(f.slug)} onChange={() => toggle(setFields)(f.slug)} label={f.name} />)}
          <div className="h-6" />
        </div>
        <div className="border-t border-line px-8 py-5 dark:border-neutral-800">
          <p className="mb-3 text-[13px] text-[#707070]">{selected} of {total} options selected</p>
          <button onClick={apply} className="inline-flex h-10 w-full items-center justify-center rounded-full bg-brand text-[15px] font-semibold text-white hover:bg-brand-dark">Apply</button>
          <button onClick={() => { setTypes([]); setWorkplaces([]); setFields([]) }} className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-full text-[15px] font-semibold text-ink hover:bg-neutral-100 dark:text-white dark:hover:bg-neutral-800">Reset Filters</button>
        </div>
      </aside>
    </div>,
    document.body,
  )
}
