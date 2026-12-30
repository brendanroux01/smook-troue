import { useEffect, useState } from 'react'
import * as api from '../lib/api'
import { EVENTS } from '../content'
import { daysLeft, inDays, today, isLate, fmtDay, num, rand, priority, isNvt } from '../lib/planner'
import { useSettings } from '../lib/useSettings'

function Stat({ n, label, tone }) {
  return (
    <div className={`stat ${tone || ''}`}>
      <span className="stat-n">{n}</span>
      <span className="stat-l">{label}</span>
    </div>
  )
}

// Alles kom uit die Beplanner en die instellings, so niks hoef twee keer ingevul te word nie.
// 'n Taak met 'n datum en 'n tyd is 'n afspraak.
function agenda(open, owing, deadline, booked) {
  const now = today()
  const task = (r) => ({ id: r.id, title: r.title, day: r.data.due, time: r.data.time, who: r.data.who, late: isLate(r), view: 'taak' })
  const pay = (r) => ({ id: r.id, title: `Betaal ${r.title || r.section}${num(r.data.owed) > 0 ? `: ${rand(num(r.data.owed))}` : ''}`, day: r.data.due, late: isLate(r), view: 'verskaffer' })
  const byDay = (a, b) => (a.day || '9').localeCompare(b.day || '9') || (a.time || '').localeCompare(b.time || '', 'af', { numeric: true })
  const isDate = (r) => r.data.due >= now && !!r.data.time

  const dates = [
    ...[...open, ...booked].filter(isDate).map(task),
    ...owing.filter((r) => r.data.due >= now).map(pay),
    ...(deadline >= now ? [{ id: 'rsvp', title: 'RSVP-sperdatum vir gaste', day: deadline, view: null }] : []),
  ].sort(byDay)

  const soon = inDays(14)
  const rest = open.filter((r) => !isDate(r))
  const level = (r) => (isLate(r) ? 0 : r.data.due && r.data.due <= soon ? 1 : priority(r) === 'hoog' ? 2 : r.section === 'Nou dadelik' && priority(r) !== 'laag' ? 3 : 9)
  const attention = [
    ...owing.filter(isLate).map((r) => ({ ...pay(r), n: 0 })),
    ...rest.map((r) => ({ ...task(r), n: level(r), high: priority(r) === 'hoog' })).filter((r) => r.n < 9),
  ].sort((a, b) => a.n - b.n || byDay(a, b))
  return { dates, attention }
}

function Agenda({ title, rows, goTo, empty }) {
  const [all, setAll] = useState(false)
  const shown = all ? rows : rows.slice(0, 8)
  return (
    <section className="admin-card">
      <h2>{title} {rows.length > 0 && <small className="ov-count">{rows.length}</small>}</h2>
      {rows.length ? (
        <ul className="plain-list ov-list">
          {shown.map((r) => (
            <li key={r.id}>
              <button onClick={() => (r.view ? goTo('beplanner', r.view) : goTo('instellings'))}>
                <span>{r.title}{r.who && <small> · {r.who}</small>}</span>
                {r.high && <span className="pill pill-wait">Hoog</span>}
                {r.day && <span className={`ov-day ${r.late ? 'late' : ''}`}>{fmtDay(r.day)}{r.time && ` ${r.time}`}{r.late && <small>verby</small>}</span>}
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="muted">{empty}</p>}
      {rows.length > 8 && <button className="link-btn" onClick={() => setAll(!all)}>{all ? 'Wys minder' : `Wys al ${rows.length}`}</button>}
    </section>
  )
}

export default function Overview({ invitations, goTo }) {
  const people = invitations.flatMap((i) => i.guests.map((g) => ({ i, g })))
  const responded = invitations.filter((i) => i.responded_at)
  const pending = invitations.filter((i) => !i.responded_at)
  const cnt = (f) => people.filter(f).length
  const pct = invitations.length ? Math.round((responded.length / invitations.length) * 100) : 0
  const messages = responded.filter((i) => i.message).sort((a, b) => b.responded_at.localeCompare(a.responded_at))

  const [plan, setPlan] = useState(null)
  const [error, setError] = useState('')
  const settings = useSettings()
  useEffect(() => { api.listPlanner().then(setPlan).catch(() => setError('Die Beplanner se inligting kon nie laai nie. Herlaai die bladsy.')) }, [])
  const tasks = (plan || []).filter((r) => r.list === 'taak' && !isNvt(r))
  const open = tasks.filter((r) => !r.done)
  const owing = (plan || []).filter((r) => r.list === 'verskaffer' && !r.done && r.data.due)
  const taskPct = tasks.length ? Math.round(((tasks.length - open.length) / tasks.length) * 100) : 0
  const { dates, attention } = agenda(open, owing, settings?.rsvp_deadline, tasks.filter((r) => r.done && r.data.status === 'klaar_bespreek'))

  return (
    <div className="overview">
      <section className="admin-card">
        <h2>Waar staan ons?</h2>
        <div className="stats">
          <Stat n={daysLeft()} label="Dae tot die troue" />
          <Stat n={responded.length} label="RSVP’s bevestig" tone="good" />
          <Stat n={pending.length} label="RSVP’s uitstaande" tone={pending.length ? 'warn' : 'good'} />
          <Stat n={plan ? open.length : '…'} label="Take nog oop" tone={open.length ? 'warn' : 'good'} />
        </div>
        <div className="ov-bars">
          <div>
            <div className="progress" role="img" aria-label={`${pct}% het geantwoord`}><span style={{ width: `${pct}%` }} /></div>
            <p className="muted small">{responded.length} van {invitations.length} uitnodigings het geantwoord ({pct}%). {people.length} mense is genooi.</p>
          </div>
          <div>
            <div className="progress" role="img" aria-label={`${taskPct}% van die take is klaar`}><span style={{ width: `${taskPct}%` }} /></div>
            <p className="muted small">{tasks.length - open.length} van {tasks.length} take is klaar ({taskPct}%).</p>
          </div>
        </div>
        {error && <p className="error">{error}</p>}
      </section>

      {plan && (
        <div className="admin-two">
          <Agenda title="Afsprake en sperdatums" rows={dates} goTo={goTo} empty="Niks met ’n datum lê voor nie. ’n Taak met ’n datum en tyd wys hier as ’n afspraak." />
          <Agenda title="Take wat aandag benodig" rows={attention} goTo={goTo} empty="Niks is dringend nie." />
        </div>
      )}

      <div className="admin-two">
        <section className="admin-card">
          <h2>{EVENTS.church}</h2>
          <div className="stats">
            <Stat n={cnt(({ g }) => g.attending_church === true)} label="Kom" tone="good" />
            <Stat n={cnt(({ i, g }) => i.invited_church && i.responded_at && g.attending_church === false)} label="Kom nie" />
            <Stat n={cnt(({ i }) => i.invited_church && !i.responded_at)} label="Onbekend" tone="warn" />
          </div>
        </section>
        <section className="admin-card">
          <h2>{EVENTS.reception}</h2>
          <div className="stats">
            <Stat n={cnt(({ g }) => g.attending_reception === true)} label="Kom" tone="good" />
            <Stat n={cnt(({ i, g }) => i.invited_reception && i.responded_at && g.attending_reception === false)} label="Kom nie" />
            <Stat n={cnt(({ i }) => i.invited_reception && !i.responded_at)} label="Onbekend" tone="warn" />
          </div>
        </section>
      </div>

      <section className="admin-card">
        <h2>Kinders en babas wat kom</h2>
        <p className="muted small">Babas het nie 'n stoel nodig nie (waentjie). Kinders kry 'n plek by die kindertafel.</p>
        <div className="stats">
          <Stat n={cnt(({ g }) => g.kind === 'kind' && g.attending_church === true)} label="Kinders: kerk" />
          <Stat n={cnt(({ g }) => g.kind === 'kind' && g.attending_reception === true)} label="Kinders: onthaal" />
          <Stat n={cnt(({ g }) => g.kind === 'baba' && g.attending_church === true)} label="Babas: kerk" />
          <Stat n={cnt(({ g }) => g.kind === 'baba' && g.attending_reception === true)} label="Babas: onthaal" />
        </div>
      </section>

      <div className="admin-two">
        <section className="admin-card">
          <h2>Nog nie geantwoord nie ({pending.length})</h2>
          {pending.length ? (
            <ul className="plain-list">
              {pending.slice(0, 12).map((i) => (
                <li key={i.id}>
                  <strong>{i.household}</strong> <code>{i.code}</code>
                </li>
              ))}
              {pending.length > 12 && <li><button className="link-btn" onClick={() => goTo('gaste')}>Sien al {pending.length}…</button></li>}
            </ul>
          ) : (
            <p className="muted">Almal het geantwoord!</p>
          )}
        </section>
      </div>

      {messages.length > 0 && (
        <section className="admin-card">
          <h2>Boodskappe van gaste</h2>
          <ul className="plain-list messages">
            {messages.map((i) => (
              <li key={i.id}><strong>{i.household}:</strong> “{i.message}”</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
