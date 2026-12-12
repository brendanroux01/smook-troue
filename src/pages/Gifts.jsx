import PageTitle from '../components/PageTitle'
import { GIFTS } from '../content'

export default function Gifts() {
  return (
    <>
      <PageTitle kicker="Met dank" title="Trougeskenke" />
      <section className="card narrow center">
        {GIFTS.map((t) => <p key={t}>{t}</p>)}
      </section>
    </>
  )
}
