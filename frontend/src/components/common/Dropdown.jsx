import { useCallback, useRef, useState } from 'react'
import useClickOutside from '../../hooks/useClickOutside'

// Generic dropdown. `trigger` is a render fn receiving { open, toggle }.
export default function Dropdown({ trigger, children, align = 'left', className = '', menuClassName = '' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)
  return (
    <div ref={ref} className={`relative ${className}`}>
      {trigger({ open, toggle: () => setOpen((o) => !o) })}
      {open && (
        <div className={`menu ${align === 'right' ? 'right-0' : 'left-0'} ${menuClassName}`} onClick={(e) => e.target.closest('[data-close]') && close()}>
          {typeof children === 'function' ? children({ close }) : children}
        </div>
      )}
    </div>
  )
}
