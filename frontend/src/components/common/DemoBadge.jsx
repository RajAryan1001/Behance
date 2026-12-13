export default function DemoBadge({ className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800 ${className}`}>
      Demo
    </span>
  )
}
