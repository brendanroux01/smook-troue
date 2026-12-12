import { useEffect, useState } from 'react'
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import Countdown from './Countdown'
import { NAV, WEDDING } from '../content'
import { DEMO } from '../lib/supabase'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    setOpen(false)
    window.scrollTo(0, 0)
  }, [pathname])
  const home = pathname === '/'

  return (
    <div className="site">
      {DEMO && <div className="demo-bar">Demo-modus: data word net in hierdie blaaier gestoor.</div>}
      <header className="site-header">
        <img src="/img/blomme-hoek.webp" alt="" className={`corner corner-left ${home ? 'corner-big' : ''}`} />
        <img src="/img/blomme-hoek.webp" alt="" className={`corner corner-right ${home ? 'corner-big' : ''}`} />
        <div className={`masthead ${home ? 'masthead-big' : ''}`}>
          <Link to="/" className="names">
            {WEDDING.bride} <span className="amp">&amp;</span> {WEDDING.groom}
          </Link>
          <p className="date">{WEDDING.dateLabel}</p>
        </div>
        <button className="menu-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Maak toe' : 'Spyskaart'}
        </button>
        <nav className={`main-nav ${open ? 'open' : ''}`} aria-label="Hoofspyskaart">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'}>
              {n.label}
            </NavLink>
          ))}
          <NavLink to="/rsvp" className="nav-rsvp">
            RSVP
          </NavLink>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
      <footer className="site-footer">
        <img src="/img/logo-cream.png" alt="" className="footer-logo" />
        <Countdown compact />
        <p>
          <Link to="/rsvp" className="btn btn-light">RSVP</Link>
        </p>
        <p className="footer-small">
          {WEDDING.brideFull} &amp; {WEDDING.groomFull} · {WEDDING.dateLabel}
        </p>
      </footer>
    </div>
  )
}
