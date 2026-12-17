import PageTitle from '../components/PageTitle'
import { ACCOMMODATION, ACCOMMODATION_MORE, ACCOMMODATION_NOTE, VENUES } from '../content'

const mapsUrl = (p) => p.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name}, ${p.address}`)}`
const origin = (p) => (p.coords ? p.coords.join(',') : `${p.name}, ${p.address}`)
const route = (p, v) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin(p))}&destination=${v.coords.join(',')}&travelmode=driving`
const tel = (n) => `tel:${n.replace(/\s/g, '')}`

const info = (p) => p.url || `https://www.google.com/search?q=${encodeURIComponent(`${p.name} ${p.address}`)}`

function Place({ p }) {
  return (
    <article className="stay-card">
      <h3>{p.name}</h3>
      <p className="stay-address">{p.address}</p>
      <p className="stay-note">{p.note}</p>
      <p className="stay-routes">
        <a href={route(p, VENUES.church)} target="_blank" rel="noreferrer">Roete na die kerk</a>
        {' · '}
        <a href={route(p, VENUES.reception)} target="_blank" rel="noreferrer">Roete na die onthaal</a>
      </p>
      <div className="stay-actions">
        {p.contact
          ? <a className="btn btn-primary btn-small" href={tel(p.contact)}>Bel {p.contact}</a>
          : <a className="btn btn-primary btn-small" href={info(p)} target="_blank" rel="noreferrer">Kontakbesonderhede</a>}
        <a className="btn btn-outline btn-small" href={mapsUrl(p)} target="_blank" rel="noreferrer">Kaart</a>
        <a className="btn btn-outline btn-small" href={info(p)} target="_blank" rel="noreferrer">Meer inligting</a>
      </div>
    </article>
  )
}

export default function Stay() {
  return (
    <>
      <PageTitle kicker="Vir gaste wat van ver af kom" title="Verblyf">{ACCOMMODATION_NOTE}</PageTitle>
      {ACCOMMODATION.map((g) => (
        <section key={g.group || 'verblyf'} className="stay-group">
          {g.group && <h2 className="script-heading center">{g.group}</h2>}
          {g.intro && <p className="center muted">{g.intro}</p>}
          <div className="stay-grid">
            {g.places.map((p) => <Place key={p.name} p={p} />)}
          </div>
        </section>
      ))}
      <p className="center muted stay-more">{ACCOMMODATION_MORE}</p>
    </>
  )
}
