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

  // Sagte "fade-up" vir kaarte en blokke soos hulle in sig kom
  useEffect(() => {
    const SEL = '.content .card, .content .quick-link, .content .timeline li, .content .inspo, .content .couple-photo, .content .gallery-item, .content .stay-card, .content .custom-card'
    const seen = new WeakSet()
    let raf = 0
    const check = () => {
      raf = 0
      const limit = window.innerHeight * 0.92
      document.querySelectorAll('.reveal:not(.in)').forEach((el) => {
        if (el.getBoundingClientRect().top < limit) el.classList.add('in')
      })
    }
    const scan = () => {
      let n = 0
      document.querySelectorAll(SEL).forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        el.classList.add('reveal')
        el.style.setProperty('--d', `${Math.min(n++, 5) * 70}ms`)
      })
      requestAnimationFrame(check)
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check) }
    scan()
    const mo = new MutationObserver(scan)
    const main = document.querySelector('.content')
    if (main) mo.observe(main, { childList: true, subtree: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      mo.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [pathname])
  const home = pathname === '/'

  return (
    <div className="site">
      {DEMO && <div className="demo-bar">Demo-modus: data word net in hierdie blaaier gestoor.</div>}
      <header className="site-header">
        <img src="/img/blommeslinger.webp" alt="" className={`garland ${home ? 'garland-big' : ''}`} />
        <div className="masthead">
          <Link to="/" className="names">
            {WEDDING.bride} <span className="amp">&amp;</span> {WEDDING.groom}
          </Link>
          <p className="date">{WEDDING.dateLabel} · {WEDDING.ceremonyTime}</p>
        </div>
        <button className="menu-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Maak toe' : 'Inhoud'}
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
      <div className="page-body">
        <div className="wm wm-l" aria-hidden="true" />
        <div className="wm wm-r" aria-hidden="true" />
        <main key={pathname} className="content page-enter">
          <Outlet />
          <PageNav pathname={pathname} />
        </main>
      </div>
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

function PageNav({ pathname }) {
  const i = NAV.findIndex((n) => n.to === pathname)
  if (i < 0) return null
  const prev = NAV[i - 1]
  const next = NAV[i + 1]
  return (
    <nav className="page-nav" aria-label="Volgende bladsy">
      {prev ? (
        <Link to={prev.to} className="page-nav-link prev">
          <small>‹ Vorige</small>
          <strong>{prev.label}</strong>
        </Link>
      ) : <span />}
      {next ? (
        <Link to={next.to} className="page-nav-link next">
          <small>Volgende ›</small>
          <strong>{next.label}</strong>
        </Link>
      ) : (
        <Link to="/rsvp" className="page-nav-link next">
          <small>Laastens ›</small>
          <strong>RSVP</strong>
        </Link>
      )}
    </nav>
  )
}
