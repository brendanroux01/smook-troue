import PageTitle from '../components/PageTitle'
import { DRESS_CODE as D } from '../content'

export default function DressCode() {
  return (
    <>
      <PageTitle kicker="Dragkode · Formeel" title={D.title}>{D.intro}</PageTitle>
      <div className="two-col">
        <section className="card">
          <h2>Dames</h2>
          {D.ladies.map((p) => <p key={p}>{p}</p>)}
          <h3>Hoede en hoofbedekkings</h3>
          {D.hats.map((p) => <p key={p}>{p}</p>)}
        </section>
        <section className="card">
          <h2>Here</h2>
          <p>{D.men}</p>
          <h3>Praktiese wenk</h3>
          <p>{D.tip}</p>
          <h3>Ons kleure</h3>
          <div className="palette">
            {D.palette.map((c) => (
              <div key={c.hex} className="swatch">
                <span style={{ background: c.hex }} />
                <small>{c.name}</small>
              </div>
            ))}
          </div>
        </section>
      </div>
      <h2 className="center script-heading">Inspirasie</h2>
      <figure className="inspo">
        <img src="/img/dragkode-inspirasie.jpg" alt="Inspirasie: dames in kleurvolle formele rokke met hoede, en here in formele pakke" loading="lazy" />
      </figure>
      <figure className="inspo">
        <img src="/img/dragkode-uitrustings.jpg" alt="Voorbeelde van formele rokke, hoede en pakke in die troue se kleure" loading="lazy" />
      </figure>
    </>
  )
}
