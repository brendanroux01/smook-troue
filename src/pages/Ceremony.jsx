import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import PageTitle from '../components/PageTitle'
import { CEREMONY as C } from '../content'

const ICONS = {
  people: <><circle cx="9" cy="8" r="3.2" /><circle cx="16.5" cy="9" r="2.6" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><path d="M15 14.3c3 .1 5.5 2.6 5.5 5.7" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" />,
  chair: <><path d="M6 11V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v5" /><path d="M4 11a2 2 0 0 1 2 2v2h12v-2a2 2 0 1 1 2 2v2H4v-2a2 2 0 0 1 0-4z" /><path d="M6 17v3M18 17v3" /></>,
  flower: <><circle cx="12" cy="12" r="2.2" /><path d="M12 9.8C10 6 10.5 3.5 12 3c1.5.5 2 3 0 6.8zM12 14.2c2 3.8 1.5 6.3 0 6.8-1.5-.5-2-3 0-6.8zM9.8 12C6 14 3.5 13.5 3 12c.5-1.5 3-2 6.8 0zM14.2 12c3.8-2 6.3-1.5 6.8 0-.5 1.5-3 2-6.8 0z" /></>,
  phone: <><rect x="7" y="3" width="10" height="18" rx="2.2" /><path d="M11 18h2" /><path d="M3 3l18 18" /></>,
  camera: <><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><circle cx="12" cy="13" r="3.4" /></>,
}

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

export default function Ceremony() {
  const [open, setOpen] = useState(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <PageTitle kicker={C.kicker} title={C.title}>{C.lead}</PageTitle>
      <section className="card narrow center">
        {C.intro.map((p) => <p key={p}>{p}</p>)}
      </section>
      <div className="custom-grid">
        {C.cards.map((c) => (
          <button key={c.title} type="button" className="custom-card" onClick={() => setOpen(c)}>
            <Icon name={c.icon} />
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <span className="custom-more">Meer inligting</span>
          </button>
        ))}
      </div>
      <section className="narrow center closing-block">
        {C.closing.map((p) => <p key={p}>{p}</p>)}
        <p className="signoff closing">{C.signoff}</p>
      </section>

      {open && createPortal(
        <div className="custom-modal" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <div className="custom-modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="custom-close" aria-label="Maak toe" onClick={() => setOpen(null)}>×</button>
            <Icon name={open.icon} />
            <h2>{open.title}</h2>
            {open.more.map((p) => <p key={p}>{p}</p>)}
            <button type="button" className="btn btn-outline" onClick={() => setOpen(null)}>Maak toe</button>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}
