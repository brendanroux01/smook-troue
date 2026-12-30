import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { DateField } from './fields'
import * as api from '../lib/api'
import { clearSettingsCache } from '../lib/useSettings'

const toLocalInput = (iso) => {
  const d = new Date(iso)
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export default function SettingsAdmin() {
  const [s, setS] = useState(null)
  const [msg, setMsg] = useState('')
  const [qr, setQr] = useState('')
  const uploadUrl = `${window.location.origin}/oplaai`

  useEffect(() => {
    api.getSettings().then((d) => setS({ rsvp_deadline: d.rsvp_deadline, opens: toLocalInput(d.photo_upload_opens_at).slice(0, 10), openTime: toLocalInput(d.photo_upload_opens_at).slice(11) }))
    QRCode.toDataURL(uploadUrl, { width: 800, margin: 2, color: { dark: '#1f4d47', light: '#ffffff' } }).then(setQr)
  }, [uploadUrl])

  const save = async (e) => {
    e.preventDefault()
    if (!/^([01]?\d|2[0-3]):[0-5]\d$/.test(s.openTime.trim())) return setMsg('Skryf die tyd as UU:MM, bv. 09:00.')
    try {
      await api.updateSettings({ rsvp_deadline: s.rsvp_deadline, photo_upload_opens_at: new Date(`${s.opens}T${s.openTime.trim().padStart(5, '0')}`).toISOString() })
      clearSettingsCache()
      setMsg('Gestoor')
    } catch (er) {
      setMsg(er.message)
    }
  }

  if (!s) return <p>Laai…</p>
  return (
    <div className="admin-two">
      <form className="admin-card" onSubmit={save}>
        <h2>Datums</h2>
        <div className="field">
          <span>RSVP-sperdatum (gaste kan tot en met hierdie dag antwoord)</span>
          <DateField required label="RSVP-sperdatum" value={s.rsvp_deadline} onSave={(rsvp_deadline) => setS((x) => ({ ...x, rsvp_deadline }))} />
        </div>
        <div className="field">
          <span>Foto-oplaai maak oop</span>
          <div className="date-time">
            <DateField required label="Datum" value={s.opens} onSave={(opens) => setS((x) => ({ ...x, opens }))} />
            <input value={s.openTime} aria-label="Tyd" placeholder="UU:MM" maxLength={5} onChange={(e) => setS({ ...s, openTime: e.target.value })} />
          </div>
        </div>
        <button className="btn btn-primary">Stoor</button>
        {msg && <p className={msg === 'Gestoor' ? 'success' : 'error'}>{msg}</p>}
      </form>
      <section className="admin-card center">
        <h2>QR-kode vir foto-oplaai</h2>
        <p className="muted small">Druk dit vir die tafels. Dit wys na {uploadUrl}</p>
        {qr && <img src={qr} alt="QR-kode vir foto-oplaai" className="qr" />}
        {qr && <p><a className="btn btn-outline btn-small" href={qr} download="QR-foto-oplaai.png">Laai QR-kode af</a></p>}
      </section>
    </div>
  )
}
