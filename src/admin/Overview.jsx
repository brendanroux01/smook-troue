import { EVENTS } from '../content'

function Stat({ n, label, tone }) {
  return (
    <div className={`stat ${tone || ''}`}>
      <span className="stat-n">{n}</span>
      <span className="stat-l">{label}</span>
    </div>
  )
}

export default function Overview({ invitations, goTo }) {
  const people = invitations.flatMap((i) => i.guests.map((g) => ({ i, g })))
  const responded = invitations.filter((i) => i.responded_at)
  const pending = invitations.filter((i) => !i.responded_at)
  const cnt = (f) => people.filter(f).length
  const pct = invitations.length ? Math.round((responded.length / invitations.length) * 100) : 0
  const messages = responded.filter((i) => i.message).sort((a, b) => b.responded_at.localeCompare(a.responded_at))

  return (
    <div className="overview">
      <section className="admin-card">
        <h2>RSVP-vordering</h2>
        <div className="progress" aria-label={`${pct}% het geantwoord`}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="muted">{responded.length} van {invitations.length} uitnodigings het geantwoord ({pct}%)</p>
        <div className="stats">
          <Stat n={invitations.length} label="Uitnodigings" />
          <Stat n={responded.length} label="Het geantwoord" tone="good" />
          <Stat n={pending.length} label="Nog nie" tone="warn" />
          <Stat n={people.length} label="Genooide persone" />
        </div>
      </section>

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
