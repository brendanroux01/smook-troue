import { Link } from 'react-router-dom'
import Countdown from '../components/Countdown'
import { WEDDING, WELCOME } from '../content'
import { useSettings, fmtDate } from '../lib/useSettings'

export default function Home() {
  const s = useSettings()
  return (
    <div className="home">
      <section className="hero">
        <img src="/img/logo-teal.png" alt={`S & J – ${WEDDING.brideFull} en ${WEDDING.groomFull}`} className="hero-logo" />
        <p className="tagline">{WEDDING.tagline}</p>
        <Countdown />
        <Link to="/rsvp" className="btn btn-primary btn-big">RSVP</Link>
        {s && <p className="muted">Bevestig asseblief voor {fmtDate(s.rsvp_deadline)}</p>}
      </section>

      <section className="card welcome">
        <h2>Welkom</h2>
        {WELCOME.map((p) => <p key={p}>{p}</p>)}
        <p className="signoff">Liefde, {WEDDING.bride} &amp; {WEDDING.groom}</p>
      </section>

      <section className="couple-photo">
        <div className="photo-frame placeholder">
          <span>Foto van Tharina en Jeroen</span>
          <span className="tbc">Volg binnekort</span>
        </div>
      </section>

      <section className="quick-links">
        {[
          ['/die-troudag', 'Die troudag', 'Die program vir die dag'],
          ['/seremonie', 'Seremonie', 'Ons kerk en sy tradisies'],
          ['/aanwysings', 'Aanwysings', 'Kerk en plot'],
          ['/dragkode', 'Dragkode', 'Formele somerelegansie'],
          ['/verblyf', 'Verblyf', 'Vir gaste wat van ver af kom'],
          ['/trougeskenke', 'Trougeskenke', 'Tuinfonds'],
          ['/fotos', "Foto's", 'Deel julle foto\'s van die dag'],
          ['/vrae', 'Algemene vrae', 'Antwoorde op julle vrae'],
        ].map(([to, t, d]) => (
          <Link key={to} to={to} className="quick-link">
            <strong>{t}</strong>
            <span>{d}</span>
          </Link>
        ))}
      </section>
    </div>
  )
}
