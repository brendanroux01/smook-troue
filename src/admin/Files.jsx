import { useEffect, useRef, useState } from 'react'
import * as api from '../lib/api'
import { shrinkImage } from '../lib/image'

const MAX = 20 * 1024 * 1024
const DOCS = '.pdf,.doc,.docx,.xls,.xlsx'

// Aanhegsels by 'n item in die Beplanner. files = [{ path, name, type }]
// change(fn) kry die jongste lys en gee die nuwe een terug, sodat twee oplaaie mekaar nie oorskryf nie
export default function Files({ files = [], change, label, imagesOnly }) {
  const [urls, setUrls] = useState({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const input = useRef(null)
  const key = files.map((f) => f.path).join('|')

  useEffect(() => {
    if (!key) return
    let on = true
    api.plannerFileUrls(key.split('|')).then((u) => on && setUrls(u)).catch(() => on && setError('Die aanhegsels kon nie laai nie.'))
    return () => { on = false }
  }, [key])

  const add = async (list) => {
    setError('')
    const failed = []
    for (const file of list) {
      setBusy(`Laai ${file.name} op…`)
      try {
        const image = file.type.startsWith('image/')
        const up = image ? await shrinkImage(file) : { blob: file, ext: file.name.split('.').pop().toLowerCase(), type: file.type }
        if (up.blob.size > MAX) throw new Error('groter as 20 MB')
        const path = await api.uploadPlannerFile(up.blob, up.ext, up.type)
        change((old) => [...old, { path, name: file.name, type: up.type }])
      } catch (e) {
        failed.push(`${file.name} (${e.message})`)
      }
    }
    setBusy('')
    if (input.current) input.current.value = ''
    if (failed.length) setError(`Kon nie oplaai nie: ${failed.join(', ')}`)
  }
  const remove = async (f) => {
    if (!window.confirm(`Verwyder die aanhegsel “${f.name}”? Dit kan nie ontdoen word nie.`)) return
    change((old) => old.filter((x) => x.path !== f.path))
    api.deletePlannerFiles([f.path]).catch(() => {})
  }
  return (
    <div className="bp-files">
      {files.length > 0 && (
        <ul>
          {files.map((f) => (
            <li key={f.path} className={f.type?.startsWith('image/') ? 'image' : ''}>
              <a href={urls[f.path]} target="_blank" rel="noreferrer">
                {f.type?.startsWith('image/') && urls[f.path] ? <img src={urls[f.path]} alt={f.name} /> : f.name}
              </a>
              <button type="button" className="bp-x" aria-label={`Verwyder aanhegsel ${f.name}`} title="Verwyder" onClick={() => remove(f)}>×</button>
            </li>
          ))}
        </ul>
      )}
      <label className={`btn btn-outline btn-small ${busy ? 'busy' : ''}`}>
        {busy || label}
        <input ref={input} type="file" multiple disabled={!!busy} accept={imagesOnly ? 'image/*' : `image/*,${DOCS}`} onChange={(e) => add([...e.target.files])} />
      </label>
      {error && <p className="error small">{error}</p>}
    </div>
  )
}
