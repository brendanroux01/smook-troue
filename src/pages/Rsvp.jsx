import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'
import { getInvitation, submitRsvp } from '../lib/api'
import { normCode, isChild, isPlaceholderName } from '../lib/codes'
import { fmtDate, useSettings } from '../lib/useSettings'
import { EVENTS, WEDDING } from '../content'

function YesNo({ name, value, onChange, label }) {
  return (
    <fieldset className="yesno">
      <legend>{label}</legend>
      <label className={value === true ? 'on' : ''}>
        <input type="radio" name={name} checked={value === true} onChange={() => onChange(true)} /> Ja, ek kom
      </label>
      <label className={value === false ? 'on' : ''}>
        <input type="radio" name={name} checked={value === false} onChange={() => onChange(false)} /> Nee, ongelukkig nie
      </label>
    </fieldset>
  )
}

function CodeForm({ initial, error, busy, onSubmit }) {
  const [code, setCode] = useState(initial || '')
  const settings = useSettings()
  return (
    <form
      className="card narrow center"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(code)
      }}
    >
      <p>Tik die persoonlike kode op julle uitnodiging in.</p>
      {settings && (
        <p className="rsvp-deadline">Bevestig asseblief voor <strong>{fmtDate(settings.rsvp_deadline)}</strong></p>
      )}
      <label className="sr-only" htmlFor="code">Uitnodigingskode</label>
      <input
        id="code"
        className="code-input"
        value={code}
        onChange={(e) => setCode(normCode(e.target.value).slice(0, 10))}
        placeholder="bv. K7MP2Q"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck="false"
      />
      {error && <p className="error">{error}</p>}
      <button className="btn btn-primary" disabled={busy || code.length < 4}>
        {busy ? 'Soek…' : 'Gaan voort'}
      </button>
    </form>
  )
}

export default function Rsvp() {
  const { code: urlCode } = useParams()
  const nav = useNavigate()
  const [inv, setInv] = useState(null)
  const [guests, setGuests] = useState([])
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [editing, setEditing] = useState(false)

  const load = async (code) => {
    setBusy(true)
    setError('')
    try {
      const data = await getInvitation(code)
      if (!data) {
        setError('Ons kon nie hierdie kode vind nie. Kyk asseblief weer na julle uitnodiging.')
        return
      }
      setInv(data)
      setGuests(data.guests.map((g) => ({ ...g, name_input: (g.is_companion || isChild(g)) && !isPlaceholderName(g.full_name) ? g.full_name : '' })))
      setPhone(data.contact_phone || '')
      setMessage(data.message || '')
      setEditing(!data.responded_at)
      if (normCode(urlCode) !== data.code) nav(`/rsvp/${data.code}`, { replace: true })
    } catch {
      setError('Iets het verkeerd geloop. Probeer asseblief weer.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (urlCode && !inv) load(urlCode)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlCode])

  const setG = (i, patch) => setGuests((gs) => gs.map((g, j) => (j === i ? { ...g, ...patch } : g)))

  const closed = inv && new Date(`${inv.rsvp_deadline}T23:59:59+02:00`) < new Date()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const missing = guests.some(
      (g) => (inv.invited_church && g.attending_church == null) || (inv.invited_reception && g.attending_reception == null),
    )
    if (missing) return setError('Antwoord asseblief Ja of Nee vir elke persoon.')
    const noName = guests.find((g) => (g.is_companion || isChild(g)) && (g.attending_church || g.attending_reception) && !g.name_input.trim())
    if (noName) return setError(isChild(noName) ? `Vul asseblief julle ${noName.kind} se naam in.` : 'Vul asseblief jou metgesel se naam en van in.')
    if (!phone.trim()) return setError("Gee asseblief 'n kontaknommer.")
    setBusy(true)
    try {
      const data = await submitRsvp(inv.code, guests, phone, message)
      setInv(data)
      setDone(true)
      setEditing(false)
      window.scrollTo(0, 0)
    } catch (err) {
      setError(err.message || 'Iets het verkeerd geloop. Probeer asseblief weer.')
    } finally {
      setBusy(false)
    }
  }

  if (!inv)
    return (
      <>
        <PageTitle kicker={WEDDING.dateLabel} title="RSVP">
          Ons kan nie wag om saam met julle te vier nie!
        </PageTitle>
        <CodeForm initial={urlCode} error={error} busy={busy} onSubmit={load} />
      </>
    )

  const anyYes = inv.guests.some((g) => g.attending_church || g.attending_reception)

  if (!editing)
    return (
      <>
        <PageTitle kicker="RSVP" title={done ? 'Baie dankie!' : inv.household} />
        <section className="card narrow">
          {done && (
            <p className="center big">
              {anyYes ? 'Ons het julle antwoord ontvang en sien uit daarna om saam met julle te vier!' : 'Ons het julle antwoord ontvang. Julle sal gemis word!'}
            </p>
          )}
          {!done && <p className="center">Julle het reeds op {fmtDate(inv.responded_at)} geantwoord. Hier is julle antwoorde:</p>}
          <table className="summary">
            <thead>
              <tr>
                <th>Naam</th>
                {inv.invited_church && <th>Kerk</th>}
                {inv.invited_reception && <th>Plot</th>}
              </tr>
            </thead>
            <tbody>
              {inv.guests.map((g) => (
                <tr key={g.id}>
                  <td>
                    {g.full_name}
                  </td>
                  {inv.invited_church && <td>{g.attending_church ? 'Ja' : 'Nee'}</td>}
                  {inv.invited_reception && <td>{g.attending_reception ? 'Ja' : 'Nee'}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          {closed ? (
            <p className="center muted">Die sperdatum was {fmtDate(inv.rsvp_deadline)}. Kontak ons asseblief as iets verander het.</p>
          ) : (
            <p className="center">
              <button className="btn btn-outline" onClick={() => { setEditing(true); setDone(false) }}>Verander my antwoord</button>
            </p>
          )}
          <p className="center"><Link to="/die-troudag">Sien die program vir die dag</Link></p>
        </section>
      </>
    )

  if (closed)
    return (
      <>
        <PageTitle kicker="RSVP" title={inv.household} />
        <section className="card narrow center">
          <p>Die RSVP-sperdatum was {fmtDate(inv.rsvp_deadline)}. Kontak ons asseblief direk.</p>
        </section>
      </>
    )

  return (
    <>
      <PageTitle kicker="RSVP" title={inv.household}>
        Bevestig asseblief voor {fmtDate(inv.rsvp_deadline)} wie by watter geleentheid sal wees. Julle is welkom om net een by te woon.
      </PageTitle>
      <form className="rsvp-form" onSubmit={submit}>
        {guests.map((g, i) => (
          <section key={g.id} className="card guest-card">
            {isChild(g) ? (
              <>
                <h2>{g.kind === 'baba' ? 'Julle baba' : 'Julle kind'}</h2>
                <label className="field">
                  <span>{g.kind === 'baba' ? 'Baba se naam' : 'Kind se naam en van'}</span>
                  <input value={g.name_input} onChange={(e) => setG(i, { name_input: e.target.value })} placeholder="Naam en van" maxLength={100} autoComplete="off" />
                </label>
              </>
            ) : g.is_companion ? (
              <>
                <h2>Jou metgesel</h2>
                <label className="field">
                  <span>Naam en van van jou metgesel</span>
                  <input value={g.name_input} onChange={(e) => setG(i, { name_input: e.target.value })} placeholder="Naam en van" maxLength={100} autoComplete="off" />
                </label>
              </>
            ) : (
              <h2>{g.full_name}</h2>
            )}
            {inv.invited_church && (
              <YesNo name={`c${i}`} label={`${EVENTS.church}\u00a0·\u00a0${WEDDING.ceremonyTime}`} value={g.attending_church} onChange={(v) => setG(i, { attending_church: v })} />
            )}
            {inv.invited_reception && (
              <YesNo name={`r${i}`} label={`${EVENTS.reception}\u00a0·\u00a0${WEDDING.receptionTime}`} value={g.attending_reception} onChange={(v) => setG(i, { attending_reception: v })} />
            )}
          </section>
        ))}
        <section className="card">
          <label className="field">
            <span>Kontaknommer *</span>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="082 123 4567" autoComplete="tel" required maxLength={40} />
          </label>
          <label className="field">
            <span>Boodskap aan Tharina en Jeroen (opsioneel)</span>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={2000} />
          </label>
          <p className="muted small">Slegs die persone op julle uitnodiging kan RSVP. Kontak ons as iets nie reg lyk nie.</p>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary btn-big" disabled={busy}>{busy ? 'Stuur…' : 'Stuur ons antwoord'}</button>
        </section>
      </form>
    </>
  )
}
