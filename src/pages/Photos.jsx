import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageTitle from '../components/PageTitle'
import { listApprovedPhotos } from '../lib/api'
import { useSettings, fmtDate } from '../lib/useSettings'

export default function Photos() {
  const s = useSettings()
  const [photos, setPhotos] = useState(null)
  const [big, setBig] = useState(null)
  useEffect(() => {
    listApprovedPhotos().then(setPhotos).catch(() => setPhotos([]))
  }, [])
  const open = s && new Date(s.photo_upload_opens_at) <= new Date()

  return (
    <>
      <PageTitle kicker="Herinneringe" title="Foto's" />
      <div className="two-col">
        <section className="card">
          <h2>Fotohoekie by die kerk</h2>
          <p>Daar sal 'n fotohoekie by die kerk wees. Kom neem 'n foto saam met jou mense en die bruidspaar! <span className="tbc">Meer inligting volg</span></p>
        </section>
        <section className="card">
          <h2>Deel julle foto's</h2>
          {open ? (
            <>
              <p>Het jy mooi foto's van die dag geneem? Laai dit op sodat ons dit kan sien. Ons keur elke foto goed voordat dit hier verskyn.</p>
              <p><Link to="/oplaai" className="btn btn-primary">Laai foto's op</Link></p>
            </>
          ) : (
            <p>Op en ná die troudag kan julle hier julle eie foto's oplaai (oop vanaf {s ? fmtDate(s.photo_upload_opens_at) : '6 Februarie 2027'}). Daar sal ook 'n QR-kode by die troue wees.</p>
          )}
        </section>
      </div>

      <h2 className="center script-heading">Ons foto's</h2>
      <section className="card narrow center">
        <p>Foto's van ons as paartjie, en later die professionele troufoto's. <span className="tbc">Volg binnekort</span></p>
      </section>

      {photos?.length > 0 && (
        <>
          <h2 className="center script-heading">Van ons gaste</h2>
          <div className="gallery">
            {photos.map((p) => (
              <button key={p.id} className="gallery-item" onClick={() => setBig(p)}>
                <img src={p.url} alt={p.caption || `Foto deur ${p.uploader_name || "'n gas"}`} loading="lazy" />
              </button>
            ))}
          </div>
        </>
      )}

      {big && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setBig(null)}>
          <img src={big.url} alt={big.caption || ''} />
          <p>
            {big.caption}
            {big.uploader_name && <small> · {big.uploader_name}</small>}
          </p>
          <button className="btn btn-light">Maak toe</button>
        </div>
      )}
    </>
  )
}
