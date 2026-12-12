import PageTitle from '../components/PageTitle'
import { ACCOMMODATION } from '../content'

export default function Stay() {
  return (
    <>
      <PageTitle kicker="Vir gaste wat van ver af kom" title="Verblyf" />
      {ACCOMMODATION.length ? (
        <div className="grid-cards">
          {ACCOMMODATION.map((a) => (
            <section key={a.name} className="card">
              <h2>{a.name}</h2>
              {a.distance && <p><strong>Afstand:</strong> {a.distance}</p>}
              {a.price && <p><strong>Prysklas:</strong> {a.price}</p>}
              {a.contact && <p><strong>Kontak:</strong> {a.contact}</p>}
              {a.url && <p><a className="btn btn-outline" href={a.url} target="_blank" rel="noreferrer">Bespreek</a></p>}
            </section>
          ))}
        </div>
      ) : (
        <section className="card narrow center">
          <p>Ons stel 'n lys aanbevole gastehuise saam, met kontakbesonderhede, besprekingskakels, afstand vanaf die onthaal en pryse.</p>
          <p><span className="tbc">Volg binnekort</span></p>
        </section>
      )}
    </>
  )
}
