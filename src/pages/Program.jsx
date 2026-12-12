import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'
import Tbc from '../components/Tbc'
import { PROGRAM, WEDDING } from '../content'

export default function Program() {
  return (
    <>
      <PageTitle kicker={WEDDING.dateLabel} title="Die troudag">
        Hier is die program vir die dag. Julle is welkom om die hele dag saam met ons te vier, of net een van die twee geleenthede by te woon.
      </PageTitle>
      <ol className="timeline">
        {PROGRAM.map((p, i) => (
          <li key={i} className={p.break ? 'timeline-break' : ''}>
            <span className="t-time"><Tbc value={p.time} /></span>
            <span className="t-dot" aria-hidden="true" />
            <span className="t-title">{p.title}{p.note && <small className="t-note">{p.note}</small>}</span>
          </li>
        ))}
      </ol>
      <p className="center">
        <Link to="/aanwysings" className="btn btn-outline">Aanwysings na die kerk en plot</Link>
      </p>
    </>
  )
}
