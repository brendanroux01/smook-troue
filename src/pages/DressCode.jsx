import PageTitle from '../components/PageTitle'
import { DRESS_CODE as D } from '../content'

export default function DressCode() {
  return (
    <>
      <PageTitle kicker="Dragkode · Formeel" title={D.title}>{D.intro}</PageTitle>
      <div className="two-col">
        <section className="card">
          <h2>Dames</h2>
          <p>{D.ladies}</p>
        </section>
        <section className="card">
          <h2>Here</h2>
          <p>{D.men}</p>
        </section>
      </div>
      <p className="center signoff closing">{D.closing}</p>
    </>
  )
}
