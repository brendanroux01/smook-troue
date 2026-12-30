import { useMemo, useState } from 'react'
import * as api from '../lib/api'
import { newCode, normCode, rsvpLink, KINDS, KIND_LABEL } from '../lib/codes'
import { downloadTemplate, parseGuestList } from './excel'
import { WEDDING } from '../content'

const mark = (invited, v) => (!invited ? <span className="pill pill-muted">–</span> : v === true ? <span className="pill pill-yes">Ja</span> : v === false ? <span className="pill pill-no">Nee</span> : <span className="pill pill-wait">?</span>)

function waText(inv) {
  const site = window.location.origin
  return encodeURIComponent(
    [
      `Liewe ${inv.household},`,
      '',
      'Met groot vreugde nooi ons julle uit na ons troue!',
      '',
      `Saterdag, ${WEDDING.dateLabel}`,
      `Kerkseremonie om ${WEDDING.ceremonyTime} (aankoms ${WEDDING.arrivalTime})`,
      `Aandonthaal en spitbraai om ${WEDDING.receptionTime} by die plot`,
      '',
      'Al die inligting oor die dag, soos die program, aanwysings, dragkode en verblyf, is op ons webwerf:',
      site,
      '',
      'Bevestig asseblief julle bywoning met julle persoonlike kode:',
      `Kode: ${inv.code}`,
      `${rsvpLink(inv.code)}`,
      '',
      'Ons kan nie wag om hierdie spesiale dag saam met julle te vier nie!',
      '',
      'Liefde,',
      `${WEDDING.bride} & ${WEDDING.groom}`,
    ].join('\n'),
  )
}

function Editor({ inv, existingCodes, onClose, onSaved }) {
  const [f, setF] = useState(() => ({
    ...inv,
    guests: inv.guests.length ? inv.guests.map((g) => ({ ...g })) : [{ full_name: '' }],
  }))
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (p) => setF((x) => ({ ...x, ...p }))
  const setG = (i, p) => setF((x) => ({ ...x, guests: x.guests.map((g, j) => (j === i ? { ...g, ...p } : g)) }))
  const tri = (v) => (v === true ? 'ja' : v === false ? 'nee' : '')
  const fromTri = (s) => (s === 'ja' ? true : s === 'nee' ? false : null)

  const save = async (e) => {
    e.preventDefault()
    setErr('')
    const code = normCode(f.code)
    if (!f.household.trim()) return setErr('Gee die gesin of paartjie ’n naam.')
    if (code.length < 4) return setErr('Die kode moet minstens 4 karakters wees.')
    if (existingCodes.has(code) && code !== inv.code) return setErr('Hierdie kode word reeds gebruik.')
    if (!f.guests.some((g) => g.full_name.trim())) return setErr('Voeg minstens een persoon by.')
    setBusy(true)
    try {
      await api.saveInvitation({ ...f, code })
      onSaved()
    } catch (er) {
      setErr(er.message)
      setBusy(false)
    }
  }

  return (
    <div className="modal-back" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={save}>
        <h2>{inv.id ? 'Wysig uitnodiging' : 'Nuwe uitnodiging'}</h2>
        <div className="form-grid">
          <label className="field">
            <span>Gesin / Paartjie</span>
            <input value={f.household} onChange={(e) => set({ household: e.target.value })} autoFocus />
          </label>
          <label className="field">
            <span>Kode</span>
            <input value={f.code} onChange={(e) => set({ code: normCode(e.target.value).slice(0, 10) })} />
          </label>
        </div>
        <div className="checks">
          <label><input type="checkbox" checked={f.invited_church} onChange={(e) => set({ invited_church: e.target.checked })} /> Genooi na kerkseremonie</label>
          <label><input type="checkbox" checked={f.invited_reception} onChange={(e) => set({ invited_reception: e.target.checked })} /> Genooi na aandonthaal</label>
        </div>
        <h3>Persone</h3>
        <table className="edit-guests">
          <thead>
            <tr><th>Naam en van</th><th title="Gas vul self die naam in">Metgesel</th><th title="Baba: geen stoel (waentjie). Kind: plek by kindertafel.">Tipe</th><th>Kerk</th><th>Onthaal</th><th /></tr>
          </thead>
          <tbody>
            {f.guests.map((g, i) => (
              <tr key={g.id || `n${i}`}>
                <td className="eg-name"><input value={g.full_name} onChange={(e) => setG(i, { full_name: e.target.value })} placeholder={g.is_companion ? 'Metgesel (gas vul in)' : g.kind === 'kind' || g.kind === 'baba' ? `${KIND_LABEL[g.kind]} (ouers vul naam in)` : 'Naam en van'} /></td>
                <td className="center" data-label="Metgesel"><input type="checkbox" checked={!!g.is_companion} onChange={(e) => setG(i, { is_companion: e.target.checked })} title="Metgesel: die gas vul self die naam in" /></td>
                <td data-label="Tipe">
                  <select value={g.kind || 'volwassene'} onChange={(e) => setG(i, { kind: e.target.value })}>
                    {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </td>
                <td data-label="Kerk">
                  <select value={tri(g.attending_church)} onChange={(e) => setG(i, { attending_church: fromTri(e.target.value) })} disabled={!f.invited_church}>
                    <option value="">?</option><option value="ja">Ja</option><option value="nee">Nee</option>
                  </select>
                </td>
                <td data-label="Onthaal">
                  <select value={tri(g.attending_reception)} onChange={(e) => setG(i, { attending_reception: fromTri(e.target.value) })} disabled={!f.invited_reception}>
                    <option value="">?</option><option value="ja">Ja</option><option value="nee">Nee</option>
                  </select>
                </td>
                <td className="eg-x">
                  <button type="button" className="icon-btn" title="Verwyder" onClick={() => {
                    if (g.id && !window.confirm(`Verwyder ${g.full_name || 'hierdie persoon'} van die uitnodiging? Wanneer julle stoor, is die persoon se RSVP en sitplek ook weg.`)) return
                    set({ guests: f.guests.filter((_, j) => j !== i) })
                  }}>×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" className="link-btn" onClick={() => set({ guests: [...f.guests, { full_name: '' }] })}>+ Voeg persoon by</button>
        <button type="button" className="link-btn" onClick={() => set({ guests: [...f.guests, { full_name: 'Metgesel', is_companion: true }] })}>+ Voeg metgesel by (naam onbekend)</button>
        <button type="button" className="link-btn" onClick={() => set({ guests: [...f.guests, { full_name: '', kind: 'kind' }] })}>+ Voeg kind by</button>
        <button type="button" className="link-btn" onClick={() => set({ guests: [...f.guests, { full_name: '', kind: 'baba' }] })}>+ Voeg baba by</button>
        <div className="form-grid">
          <label className="field">
            <span>Kontaknommer</span>
            <input value={f.contact_phone || ''} onChange={(e) => set({ contact_phone: e.target.value })} />
          </label>
          <label className="field">
            <span>Notas (net vir julle)</span>
            <input value={f.notes || ''} onChange={(e) => set({ notes: e.target.value })} />
          </label>
        </div>
        <label className="checks">
          <span>
            <input
              type="checkbox"
              checked={!!f.responded_at}
              onChange={(e) => set({ responded_at: e.target.checked ? f.responded_at || new Date().toISOString() : null })}
            />{' '}
            Merk as geantwoord (bv. as iemand gebel het)
          </span>
        </label>
        {err && <p className="error">{err}</p>}
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Kanselleer</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? 'Stoor…' : 'Stoor'}</button>
        </div>
      </form>
    </div>
  )
}

function Importer({ existingCodes, onDone, onClose }) {
  const [preview, setPreview] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const pick = async (file) => {
    setErr('')
    setPreview(null)
    try {
      setPreview(await parseGuestList(file, existingCodes))
    } catch (e) {
      setErr(e.message)
    }
  }
  const run = async () => {
    setBusy(true)
    try {
      const n = await api.importInvitations(preview.list)
      onDone(n)
    } catch (e) {
      setErr(e.message)
      setBusy(false)
    }
  }
  const total = preview?.list.reduce((s, i) => s + i.guests.length, 0)
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Voer gastelys in uit Excel</h2>
        <p>Een ry per persoon. Persone met dieselfde “Gesin / Paartjie” kry saam een kode.</p>
        <p><button className="link-btn" onClick={downloadTemplate}>Laai die Excel-templaat af</button></p>
        <label className="file-drop small">
          <input type="file" accept=".xlsx" onChange={(e) => e.target.files[0] && pick(e.target.files[0])} />
          <strong>Kies Excel-lêer (.xlsx)</strong>
        </label>
        {err && <p className="error">{err}</p>}
        {preview && (
          <>
            <p><strong>{preview.list.length}</strong> uitnodigings met <strong>{total}</strong> persone gevind.</p>
            {preview.warnings.map((w) => <p key={w} className="warn">{w}</p>)}
            <div className="preview-scroll">
              <table className="admin-table">
                <thead><tr><th>Gesin / Paartjie</th><th>Persone</th><th>Kerk</th><th>Onthaal</th><th>Kode</th></tr></thead>
                <tbody>
                  {preview.list.map((i) => (
                    <tr key={i.code}>
                      <td>{i.household}</td>
                      <td>{i.guests.map((g) => (g.kind !== 'volwassene' ? `${g.name} (${g.kind})` : g.name)).join(', ')}</td>
                      <td>{i.invited_church ? 'Ja' : 'Nee'}</td>
                      <td>{i.invited_reception ? 'Ja' : 'Nee'}</td>
                      <td><code>{i.code}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Kanselleer</button>
          <button className="btn btn-primary" disabled={!preview?.list.length || busy} onClick={run}>
            {busy ? 'Voer in…' : `Voer ${preview?.list.length || ''} uitnodigings in`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Invitations({ invitations, reload }) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('alle')
  const [editing, setEditing] = useState(null)
  const [importing, setImporting] = useState(false)
  const [flash, setFlash] = useState('')
  const codes = useMemo(() => new Set(invitations.map((i) => i.code)), [invitations])

  const shown = invitations.filter((i) => {
    if (filter === 'ja' && !i.responded_at) return false
    if (filter === 'nee' && i.responded_at) return false
    if (!q) return true
    const s = q.toLowerCase()
    return i.household.toLowerCase().includes(s) || i.code.toLowerCase().includes(s) || i.guests.some((g) => g.full_name.toLowerCase().includes(s))
  })

  const say = (t) => {
    setFlash(t)
    setTimeout(() => setFlash(''), 3000)
  }
  const copy = async (inv) => {
    await navigator.clipboard.writeText(rsvpLink(inv.code))
    say(`Skakel vir ${inv.household} gekopieer`)
  }
  const remove = async (inv) => {
    if (!window.confirm(`Verwyder die uitnodiging vir ${inv.household}? Dit kan nie ontdoen word nie.`)) return
    await api.deleteInvitation(inv.id)
    reload()
  }

  return (
    <div>
      <div className="toolbar">
        <input className="search" placeholder="Soek naam of kode…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="alle">Almal ({invitations.length})</option>
          <option value="ja">Het geantwoord ({invitations.filter((i) => i.responded_at).length})</option>
          <option value="nee">Nog nie ({invitations.filter((i) => !i.responded_at).length})</option>
        </select>
        <span className="spacer" />
        <button className="btn btn-outline btn-small" onClick={() => setImporting(true)}>Voer Excel in</button>
        <button
          className="btn btn-primary btn-small"
          onClick={() => setEditing({ household: '', code: newCode(codes), invited_church: true, invited_reception: true, guests: [] })}
        >
          + Nuwe uitnodiging
        </button>
      </div>
      {flash && <p className="success">{flash}</p>}

      {invitations.length === 0 ? (
        <div className="admin-card center">
          <p>Nog geen gaste nie. Voer julle gastelys in uit Excel, of voeg uitnodigings een vir een by.</p>
          <button className="btn btn-primary" onClick={() => setImporting(true)}>Voer Excel in</button>
        </div>
      ) : (
        <>
        <div className="guest-cards">
          {shown.map((inv) => (
            <section key={inv.id} className="guest-card-admin">
              <header>
                <strong>{inv.household}</strong>
                {inv.responded_at ? <span className="pill pill-yes">Geantwoord</span> : <span className="pill pill-wait">Wag</span>}
              </header>
              <p className="muted small"><code>{inv.code}</code> {inv.contact_phone}</p>
              {inv.notes && <p className="muted small">{inv.notes}</p>}
              <ul>
                {inv.guests.map((g) => (
                  <li key={g.id}>
                    <span>{g.full_name}{g.is_companion && <small className="tag">metgesel</small>}{(g.kind === 'kind' || g.kind === 'baba') && <small className="tag">{g.kind}</small>}</span>
                    <small>Kerk {mark(inv.invited_church, g.attending_church)}</small>
                    <small>Onthaal {mark(inv.invited_reception, g.attending_reception)}</small>
                  </li>
                ))}
              </ul>
              <div className="guest-card-actions">
                <button className="link-btn" onClick={() => setEditing(inv)}>Wysig</button>
                <button className="link-btn" onClick={() => copy(inv)}>Kopieer skakel</button>
                <a className="link-btn" href={`https://wa.me/?text=${waText(inv)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                <button className="link-btn danger" onClick={() => remove(inv)}>Verwyder</button>
              </div>
            </section>
          ))}
        </div>
        <div className="table-scroll guest-table">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Gesin / Paartjie</th>
                <th>Persoon</th>
                <th>Kerk</th>
                <th>Onthaal</th>
                <th>Kode</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((inv) =>
                inv.guests.map((g, gi) => (
                  <tr key={g.id} className={gi === 0 ? 'group-start' : ''}>
                    {gi === 0 && (
                      <td rowSpan={inv.guests.length}>
                        <strong>{inv.household}</strong>
                        {inv.contact_phone && <small className="block muted">{inv.contact_phone}</small>}
                        {inv.notes && <small className="block muted">{inv.notes}</small>}
                      </td>
                    )}
                    <td>{g.full_name}{g.is_companion && <small className="tag">metgesel</small>}{(g.kind === 'kind' || g.kind === 'baba') && <small className="tag">{g.kind}</small>}</td>
                    <td>{mark(inv.invited_church, g.attending_church)}</td>
                    <td>{mark(inv.invited_reception, g.attending_reception)}</td>
                    {gi === 0 && (
                      <>
                        <td rowSpan={inv.guests.length}><code>{inv.code}</code></td>
                        <td rowSpan={inv.guests.length}>
                          {inv.responded_at ? <span className="pill pill-yes">Geantwoord</span> : <span className="pill pill-wait">Wag</span>}
                        </td>
                        <td rowSpan={inv.guests.length} className="row-actions">
                          <button className="link-btn" onClick={() => setEditing(inv)}>Wysig</button>
                          <button className="link-btn" onClick={() => copy(inv)}>Kopieer skakel</button>
                          <a className="link-btn" href={`https://wa.me/?text=${waText(inv)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                          <button className="link-btn danger" onClick={() => remove(inv)}>Verwyder</button>
                        </td>
                      </>
                    )}
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
        </>
      )}

      {editing && (
        <Editor
          inv={editing}
          existingCodes={codes}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            reload()
            say('Gestoor')
          }}
        />
      )}
      {importing && (
        <Importer
          existingCodes={codes}
          onClose={() => setImporting(false)}
          onDone={(n) => {
            setImporting(false)
            reload()
            say(`${n} uitnodigings ingevoer`)
          }}
        />
      )}
    </div>
  )
}
