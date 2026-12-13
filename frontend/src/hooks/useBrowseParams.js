import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

// Browse controls (sort / field / tool / location / q) are kept in the URL so views are shareable.
export default function useBrowseParams(defaults = {}) {
  const [params, setParams] = useSearchParams()
  const get = (k, d) => params.get(k) ?? defaults[k] ?? d
  const values = {
    sort: get('sort', 'recommended'),
    field: get('field', 'all'),
    tool: get('tool', 'all'),
    location: get('location', ''),
    q: get('q', ''),
  }
  const set = useCallback(
    (key, value) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (!value || value === 'all' || value === defaults[key]) next.delete(key)
          else next.set(key, value)
          return next
        },
        { replace: true },
      )
    },
    [setParams], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const reset = useCallback(() => setParams({}, { replace: true }), [setParams])
  return [values, set, reset]
}
