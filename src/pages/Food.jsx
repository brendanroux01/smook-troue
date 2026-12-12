import PageTitle from '../components/PageTitle'
import { FOOD } from '../content'

export default function Food() {
  return (
    <>
      <PageTitle kicker="Eet, drink en wees vrolik" title="Kos & drank" />
      <div className="grid-cards">
        {FOOD.map((f) => (
          <section key={f.title} className="card center">
            <h2>{f.title}</h2>
            <p>{f.text}</p>
          </section>
        ))}
      </div>
    </>
  )
}
