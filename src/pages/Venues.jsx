import PageTitle from '../components/PageTitle'
import Tbc from '../components/Tbc'
import { VENUES } from '../content'

function Row({ label, value }) {
  return (
    <div className="info-row">
      <dt>{label}</dt>
      <dd><Tbc value={value} /></dd>
    </div>
  )
}

function MapsBtn({ url }) {
  if (!url) return <p><span className="tbc">Google Maps-skakel volg</span></p>
  return <p><a className="btn btn-outline" href={url} target="_blank" rel="noreferrer">Maak oop in Google Maps</a></p>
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
            <Row label="Adres" value={c.address} />
            <Row label="Parkering" value={c.parking} />
          </dl>
          <MapsBtn url={c.mapsUrl} />
          <h3>Vingerete by die kerk</h3>
          <p>{c.food}</p>
        </section>
        <section className="card">
          <h2>{r.heading}</h2>
          <dl>
            <Row label="Plek" value={r.name} />
            <Row label="Adres" value={r.address} />
            <Row label="Ingang" value={r.directions} />
            <Row label="Parkering" value={r.parking} />
          </dl>
          <MapsBtn url={r.mapsUrl} />
          <p className="note">Wenk: 'n gedeelte van die onthaalarea is plaveisel en gruis, so kies gemaklike skoene.</p>
        </section>
      </div>
    </>
  )
}
