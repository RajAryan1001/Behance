import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react'
import { dismissToast } from '../../features/ui/uiSlice'

function Toast({ t }) {
  const dispatch = useAppDispatch()
  useEffect(() => {
    if (t.duration === 0) return undefined
    const id = setTimeout(() => dispatch(dismissToast(t.id)), t.duration ?? 3200)
    return () => clearTimeout(id)
  }, [t.id, t.duration, dispatch])
  const Icon = t.type === 'error' ? AlertTriangle : t.type === 'info' ? Info : CheckCircle2
  const color = t.type === 'error' ? 'text-red-400' : t.type === 'info' ? 'text-blue-300' : 'text-emerald-400'
  return (
    <div className="pointer-events-auto flex items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-pop animate-slideUp dark:bg-neutral-800">
      <Icon size={18} className={color} />
      <span className="whitespace-pre-line">{t.message}</span>
      <button onClick={() => dispatch(dismissToast(t.id))} className="ml-2 opacity-60 hover:opacity-100" aria-label="Dismiss">
        <X size={16} />
      </button>
    </div>
  )
}

export default function Toasts() {
  const toasts = useAppSelector((s) => s.ui.toasts)
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[100] flex -translate-x-1/2 flex-col items-center gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} t={t} />
      ))}
    </div>
  )
}
