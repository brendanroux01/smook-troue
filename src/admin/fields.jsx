import { useEffect, useRef, useState } from 'react'
import { fmtDay, parseDay } from '../lib/planner'

// 'n Invoerveld kan nie op papier na 'n tweede reël oorloop nie, so die druk wys gewone teks in die plek daarvan
export const Printed = ({ children }) => (children ? <span className="bp-p" aria-hidden="true">{children}</span> : null)

// Datum as DD/MM/JJJJ. 'n Gewone datumveld wys die formaat van die toestel (soms MM/DD), so hier word getik
// of met die kalender gekies. value en onSave werk met JJJJ-MM-DD.
export function DateField({ value, onSave, label, required, className = '' }) {
  const [v, setV] = useState(fmtDay(value))
  const [bad, setBad] = useState(false)
  const typing = useRef(false)
  useEffect(() => { if (!typing.current) { setV(fmtDay(value)); setBad(false) } }, [value])

  const change = (e) => {
    let t = e.target.value
    typing.current = true
    // Die foon se syfersleutelbord het nie 'n skuinsstreep nie
    if (t.length > v.length && /^\d{2}$|^\d{2}\/\d{2}$/.test(t)) t += '/'
    setV(t)
    setBad(false)
    const day = /\d{4}$/.test(t) && parseDay(t)
    if (day && day !== value) onSave(day)
  }
  const blur = () => {
    typing.current = false
    const day = parseDay(v)
    if (!v.trim() && !required) { if (value) onSave(''); return }
    if (!day) return setBad(true)
    setV(fmtDay(day))
    if (day !== value) onSave(day)
  }
  return (
    <span className={`date-field ${className} ${bad ? 'bad' : ''}`}>
      <input type="text" inputMode="numeric" placeholder="DD/MM/JJJJ" maxLength={10} value={v} title={label} aria-label={label} aria-invalid={bad} onChange={change} onBlur={blur}
        onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur() }} />
      <span className="date-pick">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 2.5v5M16 2.5v5" /></svg>
        <input type="date" tabIndex={-1} aria-label={`${label}: kies op die kalender`} value={value || ''}
          onClick={(e) => { try { e.currentTarget.showPicker() } catch { /* ouer blaaiers maak self oop */ } }}
          onChange={(e) => { if (e.target.value || !required) onSave(e.target.value) }} />
      </span>
      {bad && <small className="date-error">Gebruik DD/MM/JJJJ</small>}
      <Printed>{fmtDay(value)}</Printed>
    </span>
  )
}
