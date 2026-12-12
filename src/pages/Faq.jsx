import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'
import Tbc from '../components/Tbc'
import { FAQ, CONTACT } from '../content'
import { useSettings, fmtDate } from '../lib/useSettings'

export default function Faq() {
  const s = useSettings()
  const answer = (f) => {
    if (f.a === 'contact')
      return CONTACT.name ? <>{CONTACT.name}{CONTACT.phone && <> · <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`}>{CONTACT.phone}</a></>}</> : <>Aangewese kontakpersoon: <Tbc value={null} /></>
    if (f.a === 'deadline') return s ? <>Voor of op {fmtDate(s.rsvp_deadline)}. <Link to="/rsvp">RSVP hier</Link>.</> : '…'
    return f.link ? <>{f.a} <Link to={f.link}>Gaan soontoe</Link>.</> : f.a
  }
  return (
    <>
      <PageTitle kicker="FAQ" title="Algemene vrae" />
      <div className="faq">
        {FAQ.map((f) => (
          <details key={f.q} className="card">
            <summary>{f.q}</summary>
            <p>{answer(f)}</p>
          </details>
        ))}
      </div>
    </>
  )
}
