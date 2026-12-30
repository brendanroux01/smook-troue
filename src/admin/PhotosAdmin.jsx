import { useEffect, useState, useCallback } from 'react'
import * as api from '../lib/api'
import { fmtMoment } from '../lib/planner'

const TABS = [
  ['pending', 'Wag vir goedkeuring'],
  ['approved', 'Goedgekeur'],
  ['rejected', 'Verwerp'],
]

export default function PhotosAdmin() {
  const [status, setStatus] = useState('pending')
  const [photos, setPhotos] = useState(null)
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    setPhotos(null)
    try {
      setPhotos(await api.listPhotos(status))
    } catch (e) {
      setErr(e.message)
      setPhotos([])
    }
  }, [status])
  useEffect(() => { load() }, [load])

  const act = async (p, s) => {
    setPhotos((ps) => ps.filter((x) => x.id !== p.id))
    try {
      if (s === 'delete') await api.deletePhoto(p)
      else await api.setPhotoStatus(p.id, s)
    } catch (e) {
      setErr(e.message)
      load()
    }
  }

  return (
    <div>
      <div className="toolbar">
        {TABS.map(([k, l]) => (
          <button key={k} className={`chip ${status === k ? 'active' : ''}`} onClick={() => setStatus(k)}>{l}</button>
        ))}
      </div>
      {err && <p className="error">{err}</p>}
      {!photos ? (
        <p>Laai…</p>
      ) : !photos.length ? (
        <div className="admin-card center muted">Geen foto's hier nie.</div>
      ) : (
        <div className="mod-grid">
          {photos.map((p) => (
            <figure key={p.id} className="mod-item">
              <a href={p.url} target="_blank" rel="noreferrer"><img src={p.url} alt={p.caption || ''} loading="lazy" /></a>
              <figcaption>
                {p.caption && <span>{p.caption}</span>}
                <small className="muted">{p.uploader_name || 'Onbekend'} · {fmtMoment(p.created_at)}</small>
              </figcaption>
              <div className="mod-actions">
                {status !== 'approved' && <button className="btn btn-primary btn-small" onClick={() => act(p, 'approved')}>Keur goed</button>}
                {status !== 'rejected' && <button className="btn btn-outline btn-small" onClick={() => act(p, 'rejected')}>{status === 'approved' ? 'Haal af' : 'Verwerp'}</button>}
                {status === 'rejected' && (
                  <button className="btn btn-ghost-dark btn-small" onClick={() => window.confirm('Vee hierdie foto permanent uit?') && act(p, 'delete')}>Vee uit</button>
                )}
              </div>
            </figure>
          ))}
        </div>
      )}
    </div>
  )
}
