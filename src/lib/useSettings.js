import { useEffect, useState } from 'react'
import { getSettings } from './api'

let cache = null
export function useSettings() {
  const [s, setS] = useState(cache)
  useEffect(() => {
    if (cache) return
    getSettings().then((d) => { cache = d; setS(d) }).catch(() => {})
  }, [])
  return s
}
export const clearSettingsCache = () => { cache = null }

export function fmtDate(d) {
  if (!d) return ''
  const dt = typeof d === 'string' && d.length === 10 ? new Date(`${d}T12:00:00`) : new Date(d)
  return dt.toLocaleDateString('af-ZA', { day: 'numeric', month: 'long', year: 'numeric' })
}
