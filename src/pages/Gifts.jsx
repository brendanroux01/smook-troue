import PageTitle from '../components/PageTitle'
import { GIFTS, BANK, BANK_NOTE } from '../content'

export default function Gifts() {
  return (
    <>
      <PageTitle kicker="Met dank" title="Trougeskenke" />
      <section className="card narrow center">
        {GIFTS.map((t) => <p key={t}>{t}</p>)}
      </section>
      <section className="card narrow center">
        <h2>Tuinfonds</h2>
        <dl className="bank">
          {BANK.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="bank-note">{BANK_NOTE}</p>
      </section>
    </>
  )
}
