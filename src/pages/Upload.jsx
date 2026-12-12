import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'
import { uploadPhoto } from '../lib/api'
import { shrinkImage } from '../lib/image'
import { useSettings, fmtDate } from '../lib/useSettings'

const MAX_FILES = 20

export default function Upload() {
  const s = useSettings()
  const [files, setFiles] = useState([])
  const [name, setName] = useState(() => localStorage.getItem('foto-naam') || '')
  const [caption, setCaption] = useState('')
  const [progress, setProgress] = useState(null)
  const [result, setResult] = useState(null)

  if (!s) return <PageTitle title="Laai foto's op" />
  const open = new Date(s.photo_upload_opens_at) <= new Date()

  if (!open)
    return (
      <>
        <PageTitle kicker="Foto's" title="Laai foto's op" />
        <section className="card narrow center">
          <p>Foto-oplaai maak oop op {fmtDate(s.photo_upload_opens_at)}. Ons sien uit daarna om julle foto's te sien!</p>
          <Link to="/fotos" className="btn btn-outline">Terug na foto's</Link>
        </section>
      </>
    )

  const submit = async (e) => {
    e.preventDefault()
    if (!files.length) return
    localStorage.setItem('foto-naam', name)
    let ok = 0
    let failed = 0
    for (let i = 0; i < files.length; i++) {
      setProgress({ i: i + 1, n: files.length })
      try {
        const { blob, ext, type } = await shrinkImage(files[i])
        await uploadPhoto(blob, ext, type, name, caption)
        ok++
      } catch {
        failed++
      }
    }
    setProgress(null)
    setResult({ ok, failed })
    setFiles([])
    setCaption('')
  }

  return (
    <>
      <PageTitle kicker="Foto's" title="Laai foto's op">
        Deel julle mooiste oomblikke van die dag. Tharina en Jeroen kyk eers na elke foto voordat dit op die webwerf verskyn.
      </PageTitle>
      <form className="card narrow" onSubmit={submit}>
        {result && (
          <p className={result.failed ? 'error' : 'success'}>
            {result.ok > 0 && `Dankie! ${result.ok} foto${result.ok === 1 ? '' : "'s"} is opgelaai en wag vir goedkeuring. `}
            {result.failed > 0 && `${result.failed} kon nie oplaai nie. Probeer dit asseblief weer.`}
          </p>
        )}
        <label className="file-drop">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files || []).slice(0, MAX_FILES))}
          />
          <strong>{files.length ? `${files.length} foto${files.length === 1 ? '' : "'s"} gekies` : "Kies foto's"}</strong>
          <span>Tot {MAX_FILES} op 'n slag</span>
        </label>
        <label className="field">
          <span>Jou naam (opsioneel)</span>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
        </label>
        <label className="field">
          <span>Beskrywing (opsioneel)</span>
          <input value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={300} />
        </label>
        <button className="btn btn-primary btn-big" disabled={!files.length || progress}>
          {progress ? `Laai op… ${progress.i} van ${progress.n}` : 'Laai op'}
        </button>
      </form>
    </>
  )
}
