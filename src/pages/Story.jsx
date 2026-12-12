import PageTitle from '../components/PageTitle'
import { STORY } from '../content'

export default function Story() {
  return (
    <>
      <PageTitle kicker="Tharina & Jeroen" title="Ons storie" />
      <section className="card narrow">
        {STORY.paragraphs.length ? (
          STORY.paragraphs.map((p) => <p key={p}>{p}</p>)
        ) : (
          <p className="center">
            Hoe ons ontmoet het, die verlowing en 'n paar foto's deur die jare. <span className="tbc">Volg binnekort</span>
          </p>
        )}
      </section>
    </>
  )
}
