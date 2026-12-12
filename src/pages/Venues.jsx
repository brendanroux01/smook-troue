import PageTitle from '../components/PageTitle'
import { VENUES } from '../content'

function Row({ label, value }) {
  if (!value) return null // versteek rye wat nog nie ingevul is nie
  return (
    <div className="info-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function MapsBtn({ coords, label }) {
  if (!coords) return <p><span className="tbc">Google Maps-skakel volg</span></p>
  const [lat, lng] = coords
  return (
    <>
      <div className="map">
        <iframe
          title={`Kaart: ${label}`}
          src={`https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
      <p>
        <a className="btn btn-outline" href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noreferrer">
          Maak oop in Google Maps
        </a>
      </p>
    </>
  )
}

export default function Venues() {
  const c = VENUES.church
  const r = VENUES.reception
  return (
    <>
      <PageTitle kicker="Venues" title="Aanwysings" />
      <div className="two-col">
        <section className="card">
          <h2>{c.heading}</h2>
          <dl>
            <Row label="Kerk" value={c.name} />
            <Row label="Tyd" value={c.time} />
            <Row label="Adres" value={c.address} />
            <Row label="Parkering" value={c.parking} />
          </dl>
          <MapsBtn coords={c.coords} label={c.heading} />
          <h3>Vingerete by die kerk</h3>
          <p>{c.food}</p>
        </section>
        <section className="card">
          <h2>{r.heading}</h2>
          <dl>
            <Row label="Plek" value={r.name} />
            <Row label="Tyd" value={r.time} />
            <Row label="Adres" value={r.address} />
            <Row label="Ingang" value={r.directions} />
            <Row label="Parkering" value={r.parking} />
          </dl>
          <MapsBtn coords={r.coords} label={r.name} />
          <p className="note">Wenk: 'n gedeelte van die onthaalarea is plaveisel en gruis, so kies gemaklike skoene.</p>
        </section>
      </div>
    </>
  )
}
