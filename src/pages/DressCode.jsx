import PageTitle from '../components/PageTitle'
import { DRESS_CODE as D } from '../content'
import { DRESSES, HATS, SUITS, Defs, Figure, Hat } from '../components/Fashion'

export default function DressCode() {
  return (
    <div className="dresscode">
      <Defs />
      <PageTitle kicker="Dragkode · Formeel" title={D.title}>{D.intro}</PageTitle>

      <section className="dc-panel">
        <img src="/img/blom-hoek-lyn.webp" alt="" className="dc-corner dc-corner-l" />
        <img src="/img/blom-hoek-lyn.webp" alt="" className="dc-corner dc-corner-r" />
        <h2 className="script-heading">Dames</h2>
        <div className="dc-text">
          {D.ladies.map((p) => <p key={p}>{p}</p>)}
        </div>
        <div className="fashion-row">
          {DRESSES.map((d) => <Figure key={d.label} label={d.label}>{d.el}</Figure>)}
        </div>
      </section>

      <section className="dc-panel">
        <h2 className="script-heading">Hoede en hoofbedekkings</h2>
        <div className="dc-text">
          {D.hats.map((p) => <p key={p}>{p}</p>)}
        </div>
        <div className="fashion-row hats">
          {HATS.map((h) => (
            <Figure key={h.kind} label={h.label} tall={false}><Hat kind={h.kind} /></Figure>
          ))}
        </div>
      </section>

      <section className="dc-panel">
        <img src="/img/blom-hoek-lyn.webp" alt="" className="dc-corner dc-corner-l" />
        <img src="/img/blom-hoek-lyn.webp" alt="" className="dc-corner dc-corner-r" />
        <h2 className="script-heading">Here</h2>
        <div className="dc-text"><p>{D.men}</p></div>
        <div className="fashion-row suits">
          {SUITS.map((s) => <Figure key={s.label} label={s.label}>{s.el}</Figure>)}
        </div>
      </section>

      <div className="two-col">
        <section className="card center">
          <h2>Praktiese wenk</h2>
          <p>{D.tip}</p>
        </section>
        <section className="card center">
          <h2>Ons kleure</h2>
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
    </div>
  )
}
