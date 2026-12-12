import { useEffect, useState } from 'react'
import { WEDDING } from '../content'

export default function Countdown({ compact = false }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const diff = new Date(WEDDING.dateISO).getTime() - now
  if (diff <= 0) {
    const dayEnd = new Date('2027-02-07T00:00:00+02:00').getTime()
    return <p className="countdown-text">{now < dayEnd ? 'Vandag is die groot dag!' : 'Ons is getroud! Dankie dat julle saam met ons gevier het.'}</p>
  }
  const d = Math.floor(diff / 86400000)
  const h = Math.floor((diff / 3600000) % 24)
  const m = Math.floor((diff / 60000) % 60)
  const s = Math.floor((diff / 1000) % 60)
  if (compact) return <p className="countdown-text">Nog {d} {d === 1 ? 'dag' : 'dae'} tot ons troue</p>
  return (
    <div className="countdown" role="timer" aria-label={`Nog ${d} dae tot ons troue`}>
      {[
        [d, d === 1 ? 'dag' : 'dae'],
        [h, 'uur'],
        [m, 'minute'],
        [s, 'sekondes'],
      ].map(([n, l]) => (
        <div key={l} className="countdown-cell">
          <span className="countdown-num">{String(n).padStart(2, '0')}</span>
          <span className="countdown-label">{l}</span>
        </div>
      ))}
    </div>
  )
}
