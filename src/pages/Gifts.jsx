import PageTitle from '../components/PageTitle'
import { GIFTS } from '../content'

export default function Gifts() {
  return (
    <>
      <PageTitle kicker="Met dank" title="Trougeskenke" />
      <section className="card narrow center">
        <p>Julle teenwoordigheid by ons troue is vir ons die grootste geskenk.</p>
        {GIFTS.text ? <p>{GIFTS.text}</p> : <p><span className="tbc">Verdere inligting volg</span></p>}
      </section>
    </>
  )
}
