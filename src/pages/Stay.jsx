import PageTitle from '../components/PageTitle'
import { ACCOMMODATION, ACCOMMODATION_NOTE, VENUES } from '../content'

const mapsUrl = (p) => p.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name}, ${p.address}`)}`
const origin = (p) => (p.coords ? p.coords.join(',') : `${p.name}, ${p.address}`)
const route = (p, v) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin(p))}&destination=${v.coords.join(',')}&travelmode=driving`
const tel = (n) => `tel:${n.replace(/\s/g, '')}`

function Place({ p }) {
  return (
    <article className="stay-card">
      <h3>{p.name}</h3>
      {p.rating && (
        <p className="stay-rating" aria-label={`Gradering ${p.rating} uit 5`}>
          <span className="stars">★</span> {p.rating} <small>({p.reviews} resensies)</small>
        </p>
      )}
      {p.price && <p className="stay-price">{p.price}</p>}
      {p.address && <p className="stay-address">{p.address}</p>}
      {p.note && <p className="stay-note">{p.note}</p>}
      <p className="stay-routes">
        Hoe ver?{' '}
        <a href={route(p, VENUES.church)} target="_blank" rel="noreferrer">Roete na die kerk</a>
        {' · '}
        <a href={route(p, VENUES.reception)} target="_blank" rel="noreferrer">Roete na die onthaal</a>
      </p>
      <div className="stay-actions">
        {p.contact && <a className="btn btn-primary btn-small" href={tel(p.contact)}>Bel {p.contact}</a>}
        <a className="btn btn-outline btn-small" href={mapsUrl(p)} target="_blank" rel="noreferrer">Foto's en kaart</a>
        {p.url && <a className="btn btn-outline btn-small" href={p.url} target="_blank" rel="noreferrer">Webwerf</a>}
      </div>
    </article>
  )
}

export default function Stay() {
  return (
    <>
      <PageTitle kicker="Vir gaste wat van ver af kom" title="Verblyf">{ACCOMMODATION_NOTE}</PageTitle>
      {ACCOMMODATION.map((g) => (
        <section key={g.group} className="stay-group">
          <h2 className="script-heading center">{g.group}</h2>
          {g.intro && <p className="center muted">{g.intro}</p>}
          <div className="stay-grid">
            {g.places.map((p) => <Place key={p.name} p={p} />)}
          </div>
        </section>
      ))}
    </>
  )
}
