import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import * as api from '../lib/api'
import { DEMO } from '../lib/supabase'
import Overview from './Overview'
import Invitations from './Invitations'
import Seating from './Seating'
import Planner from './Planner'
import PhotosAdmin from './PhotosAdmin'
import SettingsAdmin from './SettingsAdmin'
import { exportAll } from './excel'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(() =>
    /error_code=/.test(window.location.hash)
      ? 'Die skakel in die e-pos het verval of is reeds gebruik. Tik jou e-pos hieronder in en kliek "Wagwoord vergeet?" vir \u2019n nuwe skakel.'
      : '')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.signIn(email.trim(), password)
    } catch {
      setError('E-pos of wagwoord is verkeerd.')
    } finally {
      setBusy(false)
    }
  }
  const reset = async () => {
    if (!email.trim()) return setError('Tik eers jou e-posadres in.')
    try {
      await api.sendPasswordReset(email.trim())
      setInfo('As hierdie e-pos geregistreer is, kry jy nou ’n skakel om ’n nuwe wagwoord te kies.')
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <div className="admin-login">
      <form className="card" onSubmit={submit}>
        <img src="/img/logo-teal.png" alt="" className="login-logo" />
        <h1>Admin</h1>
        {DEMO && <p className="muted small">Demo-modus: enige e-pos en wagwoord werk.</p>}
        <label className="field">
          <span>E-pos</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </label>
        <label className="field">
          <span>Wagwoord</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required={!DEMO} />
        </label>
        {error && <p className="error">{error}</p>}
        {info && <p className="success">{info}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Meld aan…' : 'Meld aan'}</button>
        <button type="button" className="link-btn" onClick={reset}>Wagwoord vergeet?</button>
        <p><Link to="/">Terug na die webwerf</Link></p>
      </form>
    </div>
  )
}

function NewPassword({ onDone }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  return (
    <div className="admin-login">
      <form
        className="card"
        onSubmit={async (e) => {
          e.preventDefault()
          if (pw.length < 8) return setErr('Gebruik minstens 8 karakters.')
          try {
            await api.updatePassword(pw)
            onDone()
          } catch (er) {
            setErr(er.message)
          }
        }}
      >
        <h1>Kies ’n wagwoord</h1>
        <label className="field">
          <span>Nuwe wagwoord</span>
          <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
        </label>
        {err && <p className="error">{err}</p>}
        <button className="btn btn-primary">Stoor</button>
      </form>
    </div>
  )
}

const TABS = [
  ['oorsig', 'Oorsig'],
  ['gaste', 'Gaste & RSVP'],
  ['tafels', 'Tafelplassing'],
  ['beplanner', 'Beplanner'],
  ['fotos', "Foto's"],
  ['instellings', 'Instellings'],
]

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [allowed, setAllowed] = useState(null)
  const [tab, setTab] = useState('oorsig')
  const [part, setPart] = useState('taak') // afdeling waarmee die Beplanner oopmaak
  const [menu, setMenu] = useState(false) // net op selfone
  const [invitations, setInvitations] = useState(null)
  const [error, setError] = useState('')
  const [needsPw, setNeedsPw] = useState(() => /type=(recovery|invite)/.test(window.location.hash) || sessionStorage.getItem('needsPw') === '1')

  useEffect(() => {
    api.getSession().then(setSession)
    return api.onAuthChange(setSession)
  }, [])

  useEffect(() => {
    if (!session) return setAllowed(null)
    api.isAdmin().then(setAllowed).catch(() => setAllowed(false))
  }, [session])

  const reload = useCallback(async () => {
    try {
      setInvitations(await api.listInvitations())
      setError('')
    } catch (e) {
      setError(e.message)
    }
  }, [])

  useEffect(() => {
    if (allowed) reload()
  }, [allowed, reload])

  const download = async () => {
    try {
      const [seating, planner] = await Promise.all([api.getSeating(), api.listPlanner()])
      await exportAll(invitations, seating, planner)
    } catch (e) {
      setError(e.message)
    }
  }

  const goTo = (k, view = 'taak') => {
    setTab(k)
    setPart(view)
    setMenu(false)
    window.scrollTo(0, 0)
  }

  if (session === undefined) return <div className="admin-login"><p>Laai…</p></div>
  if (needsPw && session) return <NewPassword onDone={() => { setNeedsPw(false); sessionStorage.removeItem('needsPw'); window.history.replaceState(null, '', '/admin') }} />
  if (!session) return <Login />
  if (allowed === false)
    return (
      <div className="admin-login">
        <div className="card">
          <h1>Geen toegang</h1>
          <p>Hierdie rekening ({session.user?.email}) het nie admin-toegang nie.</p>
          <button className="btn btn-outline" onClick={api.signOut}>Meld af</button>
        </div>
      </div>
    )
  if (allowed === null) return <div className="admin-login"><p>Laai…</p></div>

  return (
    <div className="admin">
      <header className={`admin-header ${menu ? 'open' : ''}`}>
        <div className="admin-brand">
          <img src="/img/logo-cream.png" alt="" />
          <span>Tharina &amp; Jeroen · Admin</span>
        </div>
        <button className="admin-burger" aria-expanded={menu} aria-controls="admin-menu" onClick={() => setMenu(!menu)}>
          <span>{TABS.find(([k]) => k === tab)[1]}</span>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" role="img" aria-label={menu ? 'Maak kieslys toe' : 'Maak kieslys oop'}>
            {menu ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 6.5h16M4 12h16M4 17.5h16" />}
          </svg>
        </button>
        <nav id="admin-menu">
          {TABS.map(([k, l]) => (
            <button key={k} className={tab === k ? 'active' : ''} onClick={() => goTo(k)}>{l}</button>
          ))}
        </nav>
        <div className="admin-actions">
          <button className="btn btn-light btn-small" disabled={!invitations} onClick={download}>Laai Excel af</button>
          <Link to="/" className="btn btn-ghost btn-small">Webwerf</Link>
          <button className="btn btn-ghost btn-small" onClick={() => setNeedsPw(true)}>Verander wagwoord</button>
          <button className="btn btn-ghost btn-small" onClick={api.signOut}>Meld af</button>
        </div>
      </header>
      <main className="admin-main">
        {DEMO && <p className="demo-note">Demo-modus: veranderinge bly net in hierdie blaaier.</p>}
        {error && <p className="error">{error}</p>}
        {!invitations ? (
          <p>Laai…</p>
        ) : (
          <>
            {tab === 'oorsig' && <Overview invitations={invitations} goTo={goTo} />}
            {tab === 'gaste' && <Invitations invitations={invitations} reload={reload} />}
            {tab === 'tafels' && <Seating invitations={invitations} reload={reload} />}
            {tab === 'beplanner' && <Planner invitations={invitations} start={part} />}
            {tab === 'fotos' && <PhotosAdmin />}
            {tab === 'instellings' && <SettingsAdmin />}
          </>
        )}
      </main>
    </div>
  )
}
