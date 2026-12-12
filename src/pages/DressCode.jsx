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
        </section>
      </div>
      <figure className="inspo">
        <img
          src="/img/dragkode-dames.jpg"
          alt="Dragkode vir dames: ses formele rokke met bedekte skouers en bypassende breërand-hoede"
          loading="lazy"
        />
      </figure>
      <figure className="inspo">
        <img
          src="/img/dragkode-manne.jpg"
          alt="Dragkode vir manne: vyf formele pakke met dasse"
          loading="lazy"
        />
      </figure>
    </>
  )
}
