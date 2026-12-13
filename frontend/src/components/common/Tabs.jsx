export default function Tabs({ tabs, value, onChange, className = '' }) {
  return (
    <div className={`flex gap-6 overflow-x-auto scrollbar-none border-b border-line dark:border-neutral-800 ${className}`} role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={`tab whitespace-nowrap ${value === t.value ? 'tab-active' : ''}`}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 text-ink-mute font-medium">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}
