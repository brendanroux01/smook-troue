import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as api from '../lib/api'
import { TASK_SECTIONS, DECOR_SECTIONS, PACK_SECTIONS, GROOM_SECTIONS, MENU_SECTIONS, NOTE_SECTIONS } from '../lib/plannerSeed'
import { daysLeft, isLate, num, rand, positionForTime, headcount, drinkAmount } from '../lib/planner'

const VIEWS = [
  ['taak', 'Taaklys'],
  ['verskaffer', 'Verskaffers'],
  ['dekor', 'Dekor'],
  ['drank', 'Drank'],
  ['spyskaart', 'Spyskaart'],
  ['draaiboek', 'Draaiboek'],
  ['paklys', 'Bruid se paklys'],
  ['paklys_bruidegom', 'Bruidegom se paklys'],
  ['geskenk', 'Geskenke'],
  ['nota', 'Notas'],
]

// ---------- Data: wys dadelik, stoor in volgorde ----------

function usePlanner() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(0)
  const [removed, setRemoved] = useState(null)
  const cur = useRef([])
  const queue = useRef(Promise.resolve())

  const show = (next) => { cur.current = next; setRows(next) }
  const load = useCallback(async () => show(await api.listPlanner()), [])
  useEffect(() => { load().catch((e) => setError(e.message)) }, [load])

  useEffect(() => {
    if (!pending) return
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [pending])

  const save = (fn) => {
    setPending((n) => n + 1)
    queue.current = queue.current.then(async () => {
      try {
        await fn()
      } catch (e) {
        // Wys weer wat werklik gestoor is
        setError(`Die laaste verandering kon nie gestoor word nie, so die lys is herlaai. (${e.message})`)
        await load().catch(() => {})
      } finally {
        setPending((n) => n - 1)
      }
    })
  }
  const add = (row) => {
    setError('')
    const inList = cur.current.filter((r) => r.list === row.list)
    const full = { section: '', title: '', done: false, data: {}, position: Math.max(0, ...inList.map((r) => r.position)) + 10, ...row, id: row.id || crypto.randomUUID() }
    show([...cur.current, full])
    save(() => api.addPlannerItem(full))
  }
  const update = (id, patch) => {
    const old = cur.current.find((r) => r.id === id)
    if (!old) return
    setError('')
    const p = patch.data ? { ...patch, data: { ...old.data, ...patch.data } } : patch
    show(cur.current.map((r) => (r.id === id ? { ...r, ...p } : r)))
    save(() => api.updatePlannerItem(id, p))
  }
  const remove = (row) => {
    setError('')
    show(cur.current.filter((r) => r.id !== row.id))
    setRemoved(row)
    save(() => api.deletePlannerItem(row.id))
  }
  const undo = () => { add(removed); setRemoved(null) }

  useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => setRemoved(null), 10000)
    return () => clearTimeout(t)
  }, [removed])

  return { rows, error, saving: pending > 0, add, update, remove, removed, undo }
}

// ---------- Boustene ----------

// Stoor kort nadat die tikwerk ophou, en altyd wanneer die veld verlaat word
function Text({ value, onSave, area, late, label, ...rest }) {
  const [v, setV] = useState(value ?? '')
  const st = useRef({})
  st.current = { ...st.current, v, value: value ?? '', onSave }
  const flush = useCallback(() => {
    clearTimeout(st.current.t)
    if (st.current.dirty && st.current.v !== st.current.value) st.current.onSave(st.current.v)
    st.current.dirty = false
  }, [])
  useEffect(() => { if (!st.current.dirty) setV(value ?? '') }, [value])
  useEffect(() => flush, [flush])
  const change = (e) => {
    setV(e.target.value)
    st.current.dirty = true
    clearTimeout(st.current.t)
    if (!late) st.current.t = setTimeout(flush, 700)
  }
  const Tag = area ? 'textarea' : 'input'
  return (
    <>
      <Tag {...rest} aria-label={label} placeholder={rest.placeholder ?? label} value={v} onChange={change} onBlur={flush}
        onKeyDown={(e) => { if (!area && e.key === 'Enter') e.target.blur() }} />
      <Printed>{v}</Printed>
    </>
  )
}

// 'n Invoerveld kan nie op papier na 'n tweede reël oorloop nie, so die druk wys gewone teks in die plek daarvan
const Printed = ({ children }) => (children ? <span className="bp-p" aria-hidden="true">{children}</span> : null)

const DateField = ({ value, onSave, ...rest }) => (
  <>
    <input type="date" {...rest} value={value || ''} onChange={(e) => onSave(e.target.value)} />
    <Printed>{value && value.split('-').reverse().join('/')}</Printed>
  </>
)

const Remove = ({ row, p }) => (
  <button type="button" className="bp-x" aria-label={`Verwyder ${row.title || row.section || 'item'}`} title="Verwyder" onClick={() => p.remove(row)}>×</button>
)

function Add({ label, onAdd }) {
  const [v, setV] = useState('')
  return (
    <form className="bp-add" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onAdd(v.trim()); setV('') }}>
      <input value={v} onChange={(e) => setV(e.target.value)} placeholder={label} aria-label={label} />
      <button className="btn btn-outline btn-small" disabled={!v.trim()}>Voeg by</button>
    </form>
  )
}

const Bar = ({ rows, word }) => {
  const done = rows.filter((r) => r.done).length
  return (
    <div className="bp-progress">
      <div className="progress"><span style={{ width: `${rows.length ? (done / rows.length) * 100 : 0}%` }} /></div>
      <p className="muted small">{done} van {rows.length} {word}</p>
    </div>
  )
}

// Afmerklys in groepe. `extra` wys die ekstra velde van een ry
function Checklist({ list, sections, p, word, addLabel, extra, columns }) {
  const [open, setOpen] = useState(false)
  const all = p.rows.filter((r) => r.list === list)
  const names = [...sections, ...new Set(all.map((r) => r.section).filter((s) => !sections.includes(s)))]
  return (
    <>
      <div className="bp-top">
        <Bar rows={all} word={word} />
        <button className={`chip ${open ? 'active' : ''}`} aria-pressed={open} onClick={() => setOpen(!open)}>Net wat oop is</button>
      </div>
      <div className={columns ? 'bp-columns' : ''}>
        {names.map((s) => {
          const rows = all.filter((r) => r.section === s)
          const shown = open ? rows.filter((r) => !r.done) : rows
          return (
            <section className="admin-card bp-group" key={s}>
              <h2>{s} <small>{rows.filter((r) => r.done).length}/{rows.length}</small></h2>
              <ul className="bp-list">
                {shown.map((r) => (
                  <li key={r.id} className={`${r.done ? 'done' : ''} ${isLate(r) ? 'late' : ''}`}>
                    <input type="checkbox" checked={r.done} aria-label={`${r.title}: klaar`} onChange={(e) => p.update(r.id, { done: e.target.checked })} />
                    <div className="bp-main">
                      <Text className="bp-title" value={r.title} label="Beskrywing" onSave={(title) => p.update(r.id, { title })} />
                      {r.data.hint && <span className="muted small">{r.data.hint}</span>}
                    </div>
                    {extra && <div className="bp-extra">{extra(r)}</div>}
                    <Remove row={r} p={p} />
                  </li>
                ))}
              </ul>
              {open && !shown.length && <p className="muted small">Alles hier is klaar.</p>}
              <Add label={addLabel} onAdd={(title) => p.add({ list, section: s, title })} />
            </section>
          )
        })}
      </div>
    </>
  )
}

const field = (p, r, k, label, props) => <Text className={`bp-${k}`} value={r.data[k]} label={label} title={label} onSave={(v) => p.update(r.id, { data: { [k]: v } })} {...props} />

const mense = (v, k) => `${v} ${v === 1 ? 'volwassene' : 'volwassenes'} en ${k} ${k === 1 ? 'kind' : 'kinders'}`

// ---------- Die dele ----------

function Tasks({ p }) {
  return (
    <Checklist list="taak" sections={TASK_SECTIONS} p={p} word="take klaar" addLabel="Nuwe taak" extra={(r) => (
      <>
        {field(p, r, 'who', 'Wie')}
        <DateField className={`bp-due ${r.data.due ? '' : 'empty'}`} value={r.data.due} title="Teen wanneer" aria-label={`${r.title}: teen wanneer`} onSave={(due) => p.update(r.id, { data: { due } })} />
      </>
    )} />
  )
}

const Decor = ({ p }) => (
  <Checklist list="dekor" sections={DECOR_SECTIONS} p={p} word="items gereed" addLabel="Nuwe item" columns extra={(r) => (
    <>{field(p, r, 'qty', 'Hoeveel')}{field(p, r, 'who', 'Wie bring')}</>
  )} />
)

const Packing = ({ p }) => (
  <Checklist list="paklys" sections={PACK_SECTIONS} p={p} word="items gepak" addLabel="Nuwe item" columns
    extra={(r) => (r.section.startsWith('Iets oud') ? field(p, r, 'what', 'Wat gaan dit wees?') : null)} />
)

const GroomPacking = ({ p }) => (
  <Checklist list="paklys_bruidegom" sections={GROOM_SECTIONS} p={p} word="items gepak" addLabel="Nuwe item" columns />
)

function Vendors({ p }) {
  const rows = p.rows.filter((r) => r.list === 'verskaffer')
  return (
    <>
      <p className="muted">Hou almal se kontakbesonderhede hier, met wat nog betaal moet word.</p>
      <div className="bp-cards">
        {rows.map((r) => {
          const owed = num(r.data.owed)
          return (
            <section className="admin-card bp-card" key={r.id}>
              <div className="bp-card-top">
                <Text className="bp-heading" value={r.section} label="Soort verskaffer" onSave={(section) => p.update(r.id, { section })} />
                <Remove row={r} p={p} />
              </div>
              <Text value={r.title} label="Naam van besigheid" onSave={(title) => p.update(r.id, { title })} />
              {field(p, r, 'contact', 'Kontakpersoon')}
              <div className="bp-with-link">
                {field(p, r, 'phone', 'Telefoon', { type: 'tel' })}
                {r.data.phone && <a className="btn btn-outline btn-small" href={`tel:${r.data.phone.replace(/[^\d+]/g, '')}`}>Bel</a>}
              </div>
              {field(p, r, 'email', 'E-pos', { type: 'email' })}
              <label className="bp-check">
                <input type="checkbox" checked={r.done} onChange={(e) => p.update(r.id, { done: e.target.checked })} /> Ten volle betaal
              </label>
              {!r.done && (
                <>
                  <div className="bp-pay">
                    <label><span>Nog te betaal (R)</span>{field(p, r, 'owed', 'Bedrag', { inputMode: 'decimal' })}</label>
                    <label><span>Teen wanneer</span><DateField value={r.data.due} onSave={(due) => p.update(r.id, { data: { due } })} /></label>
                  </div>
                  {r.data.owed && owed === null && <p className="error small">Tik net ’n bedrag, bv. 3500.</p>}
                  {owed > 0 && <p className={`small ${isLate(r) ? 'error' : 'note'}`}>{rand(owed)} moet nog betaal word{isLate(r) ? ', en die datum is verby' : ''}.</p>}
                </>
              )}
              {field(p, r, 'note', 'Notas', { area: true, rows: 2 })}
            </section>
          )
        })}
      </div>
      <section className="admin-card"><h2>Nog ’n verskaffer</h2><Add label="Soort verskaffer, bv. Vervoer" onAdd={(section) => p.add({ list: 'verskaffer', section })} /></section>
    </>
  )
}

const isAlcohol = (t) => /wyn|sjampanje|bier|cider|sider|brandewyn|whisk|\bgin\b|vodka|\brum\b|likeur|alkohol/i.test(t.replace(/gemmerbier|wortelbier|alkoholvry\S*/gi, ''))

function Drinks({ p, invitations }) {
  const rows = p.rows.filter((r) => r.list === 'drank' && r.section !== 'opset')
  const setup = p.rows.find((r) => r.list === 'drank' && r.section === 'opset')
  const o = { basis: 'moontlik', volw: '', kind: '', extra: '0', ...setup?.data }
  const setO = (data) => (setup ? p.update(setup.id, { data }) : p.add({ list: 'drank', section: 'opset', position: 0, data }))
  const h = headcount(invitations, 'reception')
  const volw = o.basis === 'self' ? Math.round(num(o.volw) ?? 0) : h.kom.volw + (o.basis === 'moontlik' ? h.moontlik.volw : 0)
  const kind = o.basis === 'self' ? Math.round(num(o.kind) ?? 0) : h.kom.kind + (o.basis === 'moontlik' ? h.moontlik.kind : 0)
  const fmt = (n) => (n == null ? '' : String(n).replace('.', ','))
  return (
    <>
      <section className="admin-card">
        <h2>Vir hoeveel mense by die onthaal?</h2>
        <div className="bp-chips">
          {[['moontlik', 'Almal wat dalk kom'], ['kom', 'Net wie bevestig het'], ['self', 'Vul self in']].map(([k, l]) => (
            <button key={k} className={`chip ${o.basis === k ? 'active' : ''}`} aria-pressed={o.basis === k} onClick={() => setO({ basis: k })}>{l}</button>
          ))}
        </div>
        {o.basis === 'self' && (
          <div className="bp-pay">
            <label><span>Volwassenes</span><Text value={o.volw} label="Volwassenes" inputMode="numeric" onSave={(v) => setO({ volw: v })} /></label>
            <label><span>Kinders</span><Text value={o.kind} label="Kinders" inputMode="numeric" onSave={(v) => setO({ kind: v })} /></label>
          </div>
        )}
        <p><strong>{mense(volw, kind)}</strong>. Kinders tel net by drankies waar “Tel kinders ook” gemerk is, nooit by wyn nie. Babas tel nie.</p>
        <label className="bp-inline"><span>Ekstra vir ingeval (%)</span><Text value={o.extra} label="Ekstra persentasie" inputMode="numeric" onSave={(v) => setO({ extra: v })} /></label>
        <p className="muted small">Die gids stel 10 tot 20% ekstra voor. Gaste bring hul eie sterk drank, so dit is nie hier ingereken nie.</p>
      </section>
      <div className="bp-cards">
        {rows.map((r) => {
          const a = drinkAmount(isAlcohol(r.title) ? { ...r.data, who: 'volw' } : r.data, volw, kind, num(o.extra) ?? 0)
          return (
            <section className="admin-card bp-card" key={r.id}>
              <div className="bp-card-top">
                <Text className="bp-heading" value={r.title} label="Drankie" onSave={(title) => p.update(r.id, { title })} />
                <Remove row={r} p={p} />
              </div>
              <p className="bp-amount">{a ? <>{a[0] === a[1] ? a[0] : `${a[0]} tot ${a[1]}`} <small>{r.data.unit}</small></> : <small>Vul in hoeveel per persoon</small>}</p>
              {r.data.hint && <p className="muted small">{r.data.hint}</p>}
              <div className="bp-pay bp-three">
                {['min', 'max'].map((k) => (
                  <label key={k}><span>{k === 'min' ? 'Minste p.p.' : 'Meeste p.p.'}</span>
                    <Text value={fmt(r.data[k])} label={k === 'min' ? 'Minste per persoon' : 'Meeste per persoon'} placeholder="0" inputMode="decimal" onSave={(v) => p.update(r.id, { data: { [k]: num(v) } })} /></label>
                ))}
                <label><span>Eenheid</span>{field(p, r, 'unit', 'Eenheid')}</label>
              </div>
              {!isAlcohol(r.title) && <label className="bp-check"><input type="checkbox" checked={r.data.who === 'almal'} onChange={(e) => p.update(r.id, { data: { who: e.target.checked ? 'almal' : 'volw' } })} /> Tel kinders ook</label>}
              <label className="bp-check"><input type="checkbox" checked={r.done} onChange={(e) => p.update(r.id, { done: e.target.checked })} /> Gekoop</label>
            </section>
          )
        })}
      </div>
      <section className="admin-card"><h2>Nog ’n drankie</h2><Add label="Bv. Bier of appelsap" onAdd={(title) => p.add({ list: 'drank', title, data: { min: null, max: null, unit: 'bottels' } })} /></section>
    </>
  )
}

function Menu({ p, invitations }) {
  const rows = p.rows.filter((r) => r.list === 'spyskaart')
  const line = (h) => `${mense(h.kom.volw, h.kom.kind)} het bevestig. ${h.moontlik.volw + h.moontlik.kind} het nog nie geantwoord nie.`
  return (
    <>
      <section className="admin-card">
        <h2>Hoeveel mense eet?</h2>
        <p><strong>Vingerete by die kerk:</strong> {line(headcount(invitations, 'church'))}</p>
        <p><strong>Onthaal:</strong> {line(headcount(invitations, 'reception'))}</p>
        <p className="muted small">Merk geregte met neute of vis, sodat julle weet watter bordjies om te maak.</p>
      </section>
      <div className="bp-columns">
        {MENU_SECTIONS.map((s) => (
          <section className="admin-card bp-group" key={s}>
            <h2>{s}</h2>
            <ul className="bp-list">
              {rows.filter((r) => r.section === s).map((r) => (
                <li key={r.id}>
                  <div className="bp-main">
                    <Text className="bp-title" value={r.title} label="Gereg" onSave={(title) => p.update(r.id, { title })} />
                    <div className="bp-flags">
                      {[['nuts', 'Neute'], ['fish', 'Vis']].map(([k, l]) => (
                        <label key={k}><input type="checkbox" checked={!!r.data[k]} onChange={(e) => p.update(r.id, { data: { [k]: e.target.checked } })} /> {l}</label>
                      ))}
                    </div>
                  </div>
                  <div className="bp-extra">{field(p, r, 'note', 'Hoeveel of notas')}</div>
                  <Remove row={r} p={p} />
                </li>
              ))}
            </ul>
            <Add label="Voeg iets by" onAdd={(title) => p.add({ list: 'spyskaart', section: s, title })} />
          </section>
        ))}
      </div>
    </>
  )
}

function RunSheet({ p }) {
  const rows = p.rows.filter((r) => r.list === 'draaiboek').sort((a, b) => a.position - b.position)
  const [time, setTime] = useState('')
  const [title, setTitle] = useState('')
  const swap = (i, j) => {
    const [a, b] = [rows[i], rows[j]]
    p.update(a.id, { position: b.position })
    p.update(b.id, { position: a.position })
  }
  const add = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    p.add({ list: 'draaiboek', title: title.trim(), data: { time: time.trim() }, position: positionForTime(rows, time.trim()) })
    setTime('')
    setTitle('')
  }
  return (
    <section className="admin-card">
      <h2>Draaiboek vir 6 Februarie 2027</h2>
      <p className="muted small">Net julle sien dit. Die program vir gaste op die webwerf verander nie saam nie. ’n Tyd soos 14:15 sorteer vanself.</p>
      <ul className="bp-list bp-run">
        {rows.map((r, i) => (
          <li key={r.id}>
            <Text className="bp-time" late value={r.data.time} label="Tyd" onSave={(t) => p.update(r.id, { data: { time: t.trim() }, ...(/^\d{1,2}:\d{2}$/.test(t.trim()) ? { position: positionForTime(rows.filter((x) => x.id !== r.id), t.trim()) } : {}) })} />
            <div className="bp-main"><Text className="bp-title" value={r.title} label="Wat gebeur" onSave={(t) => p.update(r.id, { title: t })} /></div>
            <div className="bp-extra">{field(p, r, 'who', 'Wie')}{field(p, r, 'note', 'Notas')}</div>
            <span className="bp-move">
              <button type="button" disabled={i === 0} aria-label={`Skuif ${r.title} op`} onClick={() => swap(i, i - 1)}>▲</button>
              <button type="button" disabled={i === rows.length - 1} aria-label={`Skuif ${r.title} af`} onClick={() => swap(i, i + 1)}>▼</button>
            </span>
            <Remove row={r} p={p} />
          </li>
        ))}
      </ul>
      <form className="bp-add" onSubmit={add}>
        <input className="bp-time" value={time} onChange={(e) => setTime(e.target.value)} placeholder="14:15" aria-label="Tyd van nuwe item" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Wat gebeur?" aria-label="Wat gebeur" />
        <button className="btn btn-outline btn-small" disabled={!title.trim()}>Voeg by</button>
      </form>
    </section>
  )
}

function Gifts({ p, invitations }) {
  const rows = p.rows.filter((r) => r.list === 'geskenk')
  const [who, setWho] = useState('')
  const [other, setOther] = useState('')
  const [gift, setGift] = useState('')
  const [open, setOpen] = useState(false)
  const names = new Map(invitations.map((i) => [i.id, i.household]))
  const from = (r) => names.get(r.data.invitation_id) || r.data.from
  const add = (e) => {
    e.preventDefault()
    const name = who === 'ander' ? other.trim() : names.get(who)
    if (!name) return
    p.add({ list: 'geskenk', title: gift.trim(), data: { from: name, ...(who !== 'ander' ? { invitation_id: who } : {}) } })
    setWho(''); setOther(''); setGift('')
  }
  return (
    <>
      <form className="admin-card bp-gift" onSubmit={add}>
        <h2>Skryf ’n geskenk neer</h2>
        <label className="field"><span>Van wie?</span>
          <select value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">Kies ’n gesin of paartjie</option>
            {invitations.map((i) => <option key={i.id} value={i.id}>{i.household}</option>)}
            <option value="ander">Iemand anders…</option>
          </select>
        </label>
        {who === 'ander' && <label className="field"><span>Naam</span><input value={other} onChange={(e) => setOther(e.target.value)} /></label>}
        <label className="field"><span>Geskenk</span><input value={gift} onChange={(e) => setGift(e.target.value)} placeholder="Bv. kontant, handdoeke" /></label>
        <button className="btn btn-primary btn-small" disabled={!who || (who === 'ander' && !other.trim())}>Voeg by</button>
      </form>
      {rows.length > 0 && (
        <section className="admin-card">
          <div className="bp-top"><Bar rows={rows} word="bedank" /><button className={`chip ${open ? 'active' : ''}`} aria-pressed={open} onClick={() => setOpen(!open)}>Moet nog bedank word</button></div>
          <ul className="bp-list">
            {rows.filter((r) => !open || !r.done).map((r) => (
              <li key={r.id}>
                <div className="bp-main"><strong>{from(r)}</strong><Text value={r.title} label="Geskenk" onSave={(title) => p.update(r.id, { title })} /></div>
                <label className="bp-check"><input type="checkbox" checked={r.done} onChange={(e) => p.update(r.id, { done: e.target.checked })} /> Bedank</label>
                <Remove row={r} p={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

function Notes({ p }) {
  const rows = p.rows.filter((r) => r.list === 'nota')
  return (
    <div className="bp-columns">
      {NOTE_SECTIONS.map((s) => {
        const r = rows.find((x) => x.section === s)
        return (
          <section className="admin-card bp-group" key={s}>
            <h2>{s}</h2>
            <Text area rows={7} value={r?.data.text} label={s} placeholder="Tik hier…" onSave={(text) => (r ? p.update(r.id, { data: { text } }) : p.add({ list: 'nota', section: s, data: { text } }))} />
          </section>
        )
      })}
    </div>
  )
}

const PARTS = { taak: Tasks, verskaffer: Vendors, dekor: Decor, drank: Drinks, spyskaart: Menu, draaiboek: RunSheet, paklys: Packing, paklys_bruidegom: GroomPacking, geskenk: Gifts, nota: Notes }

export default function Planner({ invitations }) {
  const p = usePlanner()
  const [view, setView] = useState('taak')
  const Part = PARTS[view]
  const label = useMemo(() => VIEWS.find(([k]) => k === view)[1], [view])
  return (
    <div className="bp">
      <div className="bp-head">
        <h1>{label}</h1>
        <span className="muted small" role="status">{p.saving ? 'Stoor…' : p.rows ? 'Alles gestoor' : ''}</span>
        <button className="btn btn-outline btn-small" onClick={() => window.print()}>Druk</button>
      </div>
      <nav className="bp-tabs" aria-label="Beplanner">
        {VIEWS.map(([k, l]) => <button key={k} className={`chip ${view === k ? 'active' : ''}`} aria-current={view === k ? 'page' : undefined} onClick={() => setView(k)}>{l}</button>)}
      </nav>
      {view === 'taak' && <p className="bp-days">Nog <strong>{daysLeft()}</strong> dae tot die troue</p>}
      {p.error && <p className="error">{p.error}</p>}
      {p.rows ? <Part key={view} p={p} invitations={invitations} /> : !p.error && <p>Laai…</p>}
      {p.removed && (
        <div className="bp-undo" role="status">
          <span>{p.removed.title || p.removed.section || 'Item'} is verwyder.</span>
          <button className="btn btn-light btn-small" onClick={p.undo}>Ontdoen</button>
        </div>
      )}
    </div>
  )
}
