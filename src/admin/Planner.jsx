import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as api from '../lib/api'
import { TASK_SECTIONS, BUILD_SECTIONS, BUILD_TASKS, DECOR_SECTIONS, PACK_SECTIONS, GROOM_SECTIONS, MENU_SECTIONS, DIET_SECTION, menuFlags, NOTE_SECTIONS, OPTIONAL_DRINKS } from '../lib/plannerSeed'
import { daysLeft, inDays, today, isLate, num, rand, positionForTime, headcount, drinkPlan, drinkFor, perGlass, welcomeDrinks, isAlcohol, PRIORITIES, priority, STATUS, rowStatus, statusLabel, isClosed, isNvt, tick, ALLERGEN, allergen, GIFT_STATUS, giftStatus } from '../lib/planner'
import { DateField, Printed } from './fields'
import Files from './Files'
import Downloads from './Downloads'
import { exportList } from './excel'
import { plannerPdf } from './pdf'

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
  const addSeed = (seed) => {
    setError('')
    const have = new Set(cur.current.map((r) => r.id))
    show([...cur.current, ...seed.filter((r) => !have.has(r.id))])
    save(() => api.addPlannerSeed(seed))
  }
  // Aanhegsels word eers uitgevee wanneer 'n mens nie meer kan ontdoen nie
  const purge = (row) => {
    const paths = (row.data.files || []).map((f) => f.path)
    if (paths.length) save(() => (cur.current.some((r) => r.id === row.id) ? null : api.deletePlannerFiles(paths).catch(() => {})))
  }
  const setFiles = (id, fn) => {
    const row = cur.current.find((r) => r.id === id)
    if (row) update(id, { data: { files: fn(row.data.files || []) } })
  }
  const remove = (row) => {
    if (!window.confirm(`Verwyder “${row.title || row.section || 'hierdie item'}”?`)) return
    if (removed) purge(removed)
    setError('')
    show(cur.current.filter((r) => r.id !== row.id))
    setRemoved(row)
    save(() => api.deletePlannerItem(row.id))
  }
  const undo = () => { add(removed); setRemoved(null) }

  useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => { purge(removed); setRemoved(null) }, 10000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [removed])

  // Wat tans op die skerm gefiltreer is, sodat 'n aflaai dieselfde rye het
  const match = useRef(null)
  const exportRows = (list) => cur.current.filter((r) => r.list !== list || r.section === 'opset' || !match.current || match.current(r))

  return { rows, error, match, exportRows, saving: pending > 0, add, addSeed, update, setFiles, remove, removed, undo }
}

// ---------- Boustene ----------

// Stoor kort nadat die tikwerk ophou, en altyd wanneer die veld verlaat word
// Die naam van 'n item (bp-title) loop oor na 'n volgende reël as dit te lank vir die skerm is
function Text({ value, onSave, area, late, label, ...rest }) {
  const wrap = rest.className === 'bp-title' || rest.className === 'bp-noteline'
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
  const Tag = area || wrap ? 'textarea' : 'input'
  return (
    <>
      <Tag {...(wrap ? { rows: 1 } : {})} {...rest} aria-label={label} placeholder={rest.placeholder ?? label} value={v} onChange={change} onBlur={flush}
        onKeyDown={(e) => { if (!area && e.key === 'Enter') { e.preventDefault(); e.target.blur() } }} />
      <Printed>{v}</Printed>
    </>
  )
}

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

const Bar = ({ rows: all, word }) => {
  const rows = all.filter((r) => !isNvt(r))
  const done = rows.filter((r) => r.done).length
  return (
    <div className="bp-progress">
      <div className="progress"><span style={{ width: `${rows.length ? (done / rows.length) * 100 : 0}%` }} /></div>
      <p className="muted small">{done} van {rows.length} {word}</p>
    </div>
  )
}

const isOpen = (r) => !r.done

// Nota onder die item, sodat lang notas heeltemal leesbaar is. 'n Leë nota neem nie plek op nie
function RowNote({ r, p, label = 'Nota', always }) {
  const [open, setOpen] = useState(false)
  if (!always && !open && !r.data.note) return <button type="button" className="link-btn bp-addnote" aria-label={`${r.title}: voeg ’n nota by`} onClick={() => setOpen(true)}>+ Nota</button>
  return <div className="bp-notebox"><Text className="bp-noteline" value={r.data.note} label={label} autoFocus={open} onSave={(note) => p.update(r.id, { data: { note } })} /></div>
}
const StatusPick = ({ r, p }) => (
  <>
    <select className={`bp-status ${rowStatus(r)}`} value={rowStatus(r)} aria-label={`${r.title}: status`} title="Status" onChange={(e) => p.update(r.id, { done: isClosed(e.target.value), data: { status: e.target.value } })}>
      {STATUS[r.list].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
    </select>
    <Printed>{statusLabel(r)}</Printed>
  </>
)
function useMatch(p, fn) {
  useEffect(() => {
    p.match.current = fn
    return () => { p.match.current = null }
  })
}

// Afmerklys in groepe. `extra` wys die ekstra velde van een ry
function Checklist({ list, sections, p, word, addLabel, extra, columns, filter, tools, check = true, always }) {
  const [open, setOpen] = useState(false)
  const all = p.rows.filter((r) => r.list === list)
  useMatch(p, filter || (open ? isOpen : null))
  const names = [...sections, ...new Set(all.map((r) => r.section).filter((s) => !sections.includes(s)))]
  return (
    <>
      <div className="bp-top">
        <Bar rows={all} word={word} />
        {!tools && <button className={`chip ${open ? 'active' : ''}`} aria-pressed={open} onClick={() => setOpen(!open)}>Net wat oop is</button>}
      </div>
      {tools}
      {filter && !all.some(filter) && <p className="muted">Niks pas by hierdie keuse nie.</p>}
      <div className={columns ? `bp-columns ${check ? '' : 'one'}` : ''}>
        {names.map((s) => {
          const rows = all.filter((r) => r.section === s)
          const shown = filter ? rows.filter(filter) : open ? rows.filter((r) => !r.done) : rows
          if (filter && !shown.length) return null
          return (
            <section className="admin-card bp-group" key={s}>
              <h2>{s} <small>{rows.filter((r) => r.done && !isNvt(r)).length}/{rows.filter((r) => !isNvt(r)).length}</small></h2>
              <ul className="bp-list">
                {shown.map((r) => (
                  <li key={r.id} className={`${isNvt(r) ? 'nvt' : r.done ? 'done' : ''} ${isLate(r) ? 'late' : ''}`}>
                    {check && <input type="checkbox" checked={r.done && !isNvt(r)} aria-label={`${r.title}: klaar`} onChange={(e) => p.update(r.id, tick(r, e.target.checked))} />}
                    <div className="bp-main">
                      <Text className="bp-title" value={r.title} label="Beskrywing" onSave={(title) => p.update(r.id, { title })} />
                      {r.data.hint && <span className="muted small">{r.data.hint}</span>}
                      <RowNote r={r} p={p} always={always} />
                    </div>
                    {extra && <div className="bp-extra">{extra(r)}</div>}
                    <Remove row={r} p={p} />
                  </li>
                ))}
              </ul>
              {open && !shown.length && <p className="muted small">Alles hier is klaar.</p>}
              {!filter && <Add label={addLabel} onAdd={(title) => p.add({ list, section: s, title })} />}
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

const NO_ONE = ' '
const DUE = [['alle', 'Enige datum'], ['verby', 'Datum verby'], ['7', 'Volgende 7 dae'], ['30', 'Volgende 30 dae'], ['geen', 'Sonder datum']]

// Name onder "Wie", elkeen een keer, al is dit met 'n ander hoofletter getik
const whoNames = (rows) => [...new Map(rows.flatMap(people).map((n) => [n.toLowerCase(), n])).values()].sort((a, b) => a.localeCompare(b, 'af'))
// "Tharina & Jeroen" of "Pierre / Tharina" tel vir elkeen van hulle
const people = (r) => (r.data.who || '').split(/\s*(?:[/&,;+]|\ben\b)\s*/i).map((n) => n.trim()).filter(Boolean)
const sameWho = (r, who) => (who.trim() ? people(r).some((n) => n.toLowerCase() === who.trim().toLowerCase()) : !people(r).length)

function Tasks({ p }) {
  const [f, setF] = useState({ who: '', due: 'alle', prio: '', status: '' })
  const all = p.rows.filter((r) => r.list === 'taak')
  const names = whoNames(all)
  const active = f.who || f.due !== 'alle' || f.prio || f.status
  const match = (r) => {
    const { due } = r.data
    if (f.who && !sameWho(r, f.who)) return false
    if (f.prio && priority(r) !== f.prio) return false
    if (f.status === 'oop' ? r.done : f.status && rowStatus(r) !== f.status) return false
    if (f.due === 'geen') return !due
    if (f.due === 'verby') return isLate(r)
    if (f.due !== 'alle') return !!due && due >= today() && due <= inDays(Number(f.due))
    return true
  }
  const pick = (k, label, options) => (
    <label key={k}><span>{label}</span>
      <select value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </label>
  )
  const noBuild = !all.some((r) => BUILD_SECTIONS.includes(r.section))
  return (
    <>
      {noBuild && (
        <section className="admin-card bp-screen">
          <h2>Opbou en afbreek</h2>
          <p>Hier is {BUILD_TASKS.length} voorgestelde take vir die kerk en lapa, die plot, logistiek en die afbreek. Julle kan dit daarna verander of verwyder.</p>
          <button className="btn btn-primary btn-small" onClick={() => p.addSeed(BUILD_TASKS)}>Voeg die take by</button>
        </section>
      )}
      <Checklist list="taak" sections={TASK_SECTIONS} p={p} word="take klaar" addLabel="Nuwe taak" always filter={active ? match : null}
        tools={(
          <div className="bp-filters">
            {pick('who', 'Wie', [['', 'Almal'], ...names.map((n) => [n, n]), [NO_ONE, 'Nog niemand']])}
            {pick('due', 'Sperdatum', DUE)}
            {pick('prio', 'Prioriteit', [['', 'Alle'], ...PRIORITIES])}
            {pick('status', 'Status', [['', 'Alle'], ['oop', 'Alles wat oop is'], ...STATUS.taak])}
            {active && <button className="link-btn" onClick={() => setF({ who: '', due: 'alle', prio: '', status: '' })}>Wys alles</button>}
          </div>
        )}
        extra={(r) => (
          <>
            {field(p, r, 'who', 'Wie', { late: true })}
            <DateField className={`bp-due ${r.data.due ? '' : 'empty'}`} value={r.data.due} label="Teen wanneer" onSave={(due) => p.update(r.id, { data: { due } })} />
            {field(p, r, 'time', 'Tyd')}
            <select className={`bp-prio ${priority(r)}`} value={priority(r)} aria-label={`${r.title}: prioriteit`} title="Prioriteit" onChange={(e) => p.update(r.id, { data: { prio: e.target.value } })}>
              {PRIORITIES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            {priority(r) === 'hoog' && <Printed>Hoog</Printed>}
            <StatusPick r={r} p={p} />
          </>
        )} />
    </>
  )
}

function Decor({ p }) {
  const [only, setOnly] = useState('')
  const all = p.rows.filter((r) => r.list === 'dekor')
  return (
    <Checklist list="dekor" sections={DECOR_SECTIONS} p={p} word="items gereed of opgestel" addLabel="Nuwe item" columns check={false}
      filter={only ? (r) => rowStatus(r) === only : null}
      tools={(
        <div className="bp-chips">
          <button className={`chip ${only ? '' : 'active'}`} aria-pressed={!only} onClick={() => setOnly('')}>Alles ({all.length})</button>
          {STATUS.dekor.map(([k, l]) => [k, l, all.filter((r) => rowStatus(r) === k).length]).filter(([k, , n]) => n || k === only).map(([k, l, n]) => <button key={k} className={`chip ${only === k ? 'active' : ''}`} aria-pressed={only === k} onClick={() => setOnly(k)}>{l} ({n})</button>)}
        </div>
      )}
      extra={(r) => (
        <>
          {field(p, r, 'qty', 'Hoeveel')}{field(p, r, 'who', 'Wie bring')}
          <StatusPick r={r} p={p} />
        </>
      )} />
  )
}

const Packing = ({ p }) => (
  <Checklist list="paklys" sections={PACK_SECTIONS} p={p} word="items gepak" addLabel="Nuwe item" columns
    extra={(r) => <>{r.section.startsWith('Iets oud') && field(p, r, 'what', 'Wat gaan dit wees?')}<StatusPick r={r} p={p} /></>} />
)

const GroomPacking = ({ p }) => (
  <Checklist list="paklys_bruidegom" sections={GROOM_SECTIONS} p={p} word="items gepak" addLabel="Nuwe item" columns extra={(r) => <StatusPick r={r} p={p} />} />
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
              <label><span className="bp-label">Aankomstyd op die troudag</span>{field(p, r, 'arrive', 'Aankomstyd', { placeholder: 'Bv. 09:30' })}</label>
              <label><span className="bp-label">Wat hulle doen (diensomvang)</span>{field(p, r, 'scope', 'Diensomvang', { area: true, rows: 2, placeholder: 'Bv. spitbraai, bykosse en opdien vir 120' })}</label>
              <label className="bp-check">
                <input type="checkbox" checked={r.done} onChange={(e) => p.update(r.id, { done: e.target.checked })} /> Ten volle betaal
              </label>
              {!r.done && (
                <>
                  <div className="bp-pay">
                    <label><span>Nog te betaal (R)</span>{field(p, r, 'owed', 'Bedrag', { inputMode: 'decimal' })}</label>
                    <label><span>Teen wanneer</span><DateField value={r.data.due} label="Betaal teen" onSave={(due) => p.update(r.id, { data: { due } })} /></label>
                  </div>
                  {r.data.owed && owed === null && <p className="error small">Tik net ’n bedrag, bv. 3500.</p>}
                  {owed > 0 && <p className={`small ${isLate(r) ? 'error' : 'note'}`}>{rand(owed)} moet nog betaal word{isLate(r) ? ', en die datum is verby' : ''}.</p>}
                </>
              )}
              <div className="bp-notebox"><Text className="bp-noteline" value={r.data.note} label="Notas" onSave={(note) => p.update(r.id, { data: { note } })} /></div>
              <Files files={r.data.files} change={(fn) => p.setFiles(r.id, fn)} label="Heg kwotasie aan" />
            </section>
          )
        })}
      </div>
      <section className="admin-card"><h2>Nog ’n verskaffer</h2><Add label="Soort verskaffer, bv. Vervoer" onAdd={(section) => p.add({ list: 'verskaffer', section })} /></section>
    </>
  )
}

function Drinks({ p, invitations }) {
  const rows = p.rows.filter((r) => r.list === 'drank' && r.section !== 'opset')
  const more = OPTIONAL_DRINKS.filter((d) => !rows.some((r) => r.title.trim().toLowerCase() === d.title.toLowerCase()))
  const plan = drinkPlan(p.rows, invitations)
  const { setup, o, volw, kind } = plan
  const setO = (data) => (setup ? p.update(setup.id, { data }) : p.add({ list: 'drank', section: 'opset', position: 0, data }))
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
        <p className="muted small">Die gids stel 10 tot 20% ekstra voor. Gaste bring hul eie sterk drank, so dit is nie hier ingereken nie, tensy julle dit hier onder byvoeg.</p>
      </section>
      <div className="bp-cards">
        {rows.map((r) => {
          const a = drinkFor(r, plan)
          return (
            <section className="admin-card bp-card" key={r.id}>
              <div className="bp-card-top">
                <Text className="bp-heading" value={r.title} label="Drankie" onSave={(title) => p.update(r.id, { title })} />
                <Remove row={r} p={p} />
              </div>
              <p className="bp-amount">{a ? <>{a[0] === a[1] ? a[0] : `${a[0]} tot ${a[1]}`} <small>{r.data.unit}</small></> : <small>Vul in hoeveel per persoon</small>}</p>
              {r.data.hint && !('glass' in r.data) && <p className="muted small">{r.data.hint}</p>}
              <div className="bp-pay bp-three">
                {'glass' in r.data ? [['glasses', 'Glase p.p.', 'Glase per persoon'], ['glass', 'Glas (ml)', 'Grootte van glas in ml'], ['bottle', 'Bottel (ml)', 'Grootte van bottel in ml']].map(([k, l, full]) => (
                  <label key={k}><span>{l}</span><Text value={fmt(r.data[k])} label={full} placeholder="0" inputMode="decimal" onSave={(v) => p.update(r.id, { data: perGlass(r.data, { [k]: num(v) }) })} /></label>
                )) : ['min', 'max'].map((k) => (
                  <label key={k}><span>{k === 'min' ? 'Minste p.p.' : 'Meeste p.p.'}</span>
                    <Text value={fmt(r.data[k])} label={k === 'min' ? 'Minste per persoon' : 'Meeste per persoon'} placeholder="0" inputMode="decimal" onSave={(v) => p.update(r.id, { data: { [k]: num(v) } })} /></label>
                ))}
                {!('glass' in r.data) && <label><span>Eenheid</span>{field(p, r, 'unit', 'Eenheid')}</label>}
              </div>
              {!isAlcohol(r.title) && <label className="bp-check"><input type="checkbox" checked={r.data.who === 'almal'} onChange={(e) => p.update(r.id, { data: { who: e.target.checked ? 'almal' : 'volw' } })} /> Tel kinders ook</label>}
              <label className="bp-check"><input type="checkbox" checked={r.done} onChange={(e) => p.update(r.id, { done: e.target.checked })} /> Gekoop</label>
              <RowNote r={r} p={p} />
            </section>
          )
        })}
      </div>
      {more.length > 0 && (
        <section className="admin-card bp-screen">
          <h2>Opsionele drankies</h2>
          <p className="muted small">Dit tel eers wanneer julle dit byvoeg. Die hoeveelhede is net ’n beginpunt.</p>
          <div className="bp-chips">{more.map((d) => <button key={d.title} className="chip" onClick={() => p.add({ list: 'drank', ...d })}>+ {d.title}</button>)}</div>
        </section>
      )}
      <section className="admin-card"><h2>Nog ’n drankie</h2><Add label="Bv. appelsap" onAdd={(title) => p.add({ list: 'drank', title, data: { min: null, max: null, unit: 'bottels' } })} /></section>
    </>
  )
}

function Menu({ p, invitations }) {
  const [who, setWho] = useState('')
  const all = p.rows.filter((r) => r.list === 'spyskaart')
  const dishes = all.filter((r) => r.section !== DIET_SECTION)
  // Die private dieetnotas gaan nooit saam op een persoon se lys nie
  const match = (r) => r.section !== DIET_SECTION && sameWho(r, who)
  useMatch(p, who ? match : null)
  const rows = who ? all.filter(match) : all
  const names = whoNames(dishes)
  const known = whoNames(p.rows.filter((r) => ['taak', 'dekor', 'draaiboek', 'spyskaart'].includes(r.list)))
  const sections = who ? MENU_SECTIONS.filter((s) => rows.some((r) => r.section === s)) : MENU_SECTIONS
  const kids = headcount(invitations, 'reception')
  const welcome = welcomeDrinks(p.rows)
  const line = (h) => `${mense(h.kom.volw, h.kom.kind)} het bevestig. ${h.moontlik.volw + h.moontlik.kind} het nog nie geantwoord nie.`
  return (
    <>
      <section className="admin-card">
        <h2>Hoeveel mense eet?</h2>
        <p><strong>Vingerete by die kerk:</strong> {line(headcount(invitations, 'church'))}</p>
        <p><strong>Onthaal:</strong> {line(headcount(invitations, 'reception'))}</p>
        {welcome.length > 0 && <p><strong>Welkomdrankie:</strong> {welcome.join(', ')}</p>}
        <p className="muted small">Kies by neute en vis eers “Ja” of “Nee” wanneer die verskaffer dit bevestig het. So weet julle watter bordjies om te maak.</p>
        <div className="bp-filters bp-who-filter">
          <label><span>Wie is verantwoordelik?</span>
            <select value={who} onChange={(e) => setWho(e.target.value)}>
              {[['', 'Almal'], ...names.map((n) => [n, n]), [NO_ONE, 'Nog niemand'], ...(who && who !== NO_ONE && !names.includes(who) ? [[who, who]] : [])].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          {who && <button className="link-btn" onClick={() => setWho('')}>Wys alles</button>}
        </div>
        {who && !rows.length && <p className="muted">Geen geregte pas by hierdie keuse nie.</p>}
        <datalist id="bp-who-names">{known.map((n) => <option key={n} value={n} />)}</datalist>
        <datalist id="bp-dish-types">{['Sout', 'Soet', 'Vars', 'Hoofgereg', 'Bykos', 'Nagereg', 'Koek', 'Kinders', 'Drank', 'Opdienware', 'Opsioneel'].map((n) => <option key={n} value={n} />)}</datalist>
      </section>
      <div className="bp-columns">
        {sections.map((s) => (
          <section className="admin-card bp-group" key={s}>
            <h2>{s}</h2>
            {s === 'Kinderspyskaart' && <p className="small muted">{kids.kom.kind} {kids.kom.kind === 1 ? 'kind' : 'kinders'} het vir die onthaal bevestig, {kids.moontlik.kind} het nog nie geantwoord nie.</p>}
            <ul className="bp-list">
              {rows.filter((r) => r.section === s).map((r) => (
                <li key={r.id}>
                  <div className="bp-main">
                    <Text className="bp-title" value={r.title} label="Gereg" onSave={(title) => p.update(r.id, { title })} />
                    <div className="bp-flags">
                      {[['nuts', 'Neute'], ['fish', 'Vis']].filter(([k]) => menuFlags(r).includes(k)).map(([k, l]) => (
                        <label key={k}>{l}
                          <select className={`bp-allergen ${allergen(r, k)}`} value={allergen(r, k)} onChange={(e) => p.update(r.id, { data: { [k]: e.target.value } })}>{ALLERGEN.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                        </label>
                      ))}
                    </div>
                    <div className="bp-dish">{field(p, r, 'type', 'Tipe', { list: 'bp-dish-types' })}{field(p, r, 'qty', 'Hoeveel')}{field(p, r, 'who', 'Wie', { list: 'bp-who-names', late: true })}</div>
                    <RowNote r={r} p={p} />
                  </div>
                  <Remove row={r} p={p} />
                </li>
              ))}
            </ul>
            <Add label="Voeg iets by" onAdd={(title) => p.add({ list: 'spyskaart', section: s, title, ...(who.trim() ? { data: { who } } : {}) })} />
          </section>
        ))}
      </div>
      {!who && <section className="admin-card bp-diet">
        <h2>{DIET_SECTION}</h2>
        <p className="muted small">Net julle eie notas. Gaste sien dit nie en word nie daaroor gevra nie.</p>
        <ul className="bp-list">
          {rows.filter((r) => r.section === DIET_SECTION).map((r) => (
            <li key={r.id}>
              <div className="bp-main"><Text className="bp-title" value={r.title} label="Vir wie" onSave={(title) => p.update(r.id, { title })} /></div>
              <div className="bp-extra">{field(p, r, 'note', 'Dieet of allergie')}</div>
              <Remove row={r} p={p} />
            </li>
          ))}
        </ul>
        <Add label="Vir wie?" onAdd={(title) => p.add({ list: 'spyskaart', section: DIET_SECTION, title })} />
      </section>}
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
            <span className="bp-move">
              <button type="button" disabled={i === 0} aria-label={`Skuif ${r.title} op`} onClick={() => swap(i, i - 1)}>▲</button>
              <button type="button" disabled={i === rows.length - 1} aria-label={`Skuif ${r.title} af`} onClick={() => swap(i, i + 1)}>▼</button>
            </span>
            <Remove row={r} p={p} />
            <div className="bp-extra">{field(p, r, 'place', 'Ligging')}{field(p, r, 'who', 'Verantwoordelik')}{field(p, r, 'phone', 'Kontaknommer', { type: 'tel' })}<RowNote r={r} p={p} /></div>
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
  useMatch(p, open ? isOpen : null)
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
          <div className="bp-top"><Bar rows={rows} word="dankieboodskappe gestuur" /><button className={`chip ${open ? 'active' : ''}`} aria-pressed={open} onClick={() => setOpen(!open)}>Moet nog bedank word</button></div>
          <ul className="bp-list">
            {rows.filter((r) => !open || !r.done).map((r) => (
              <li key={r.id}>
                <div className="bp-main"><strong>{from(r)}</strong><Text value={r.title} label="Geskenk" onSave={(title) => p.update(r.id, { title })} /><RowNote r={r} p={p} /></div>
                <select className={`bp-got ${giftStatus(r)}`} value={giftStatus(r)} aria-label={`${r.title}: ontvang?`} onChange={(e) => p.update(r.id, { data: { got: e.target.value } })}>{GIFT_STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <label className="bp-check"><input type="checkbox" checked={r.done} onChange={(e) => p.update(r.id, { done: e.target.checked })} /> Dankieboodskap gestuur</label>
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
            {r && <Files files={r.data.files} change={(fn) => p.setFiles(r.id, fn)} label="Voeg foto’s by" imagesOnly />}
          </section>
        )
      })}
    </div>
  )
}

const PARTS = { taak: Tasks, verskaffer: Vendors, dekor: Decor, drank: Drinks, spyskaart: Menu, draaiboek: RunSheet, paklys: Packing, paklys_bruidegom: GroomPacking, geskenk: Gifts, nota: Notes }

export default function Planner({ invitations, start = 'taak' }) {
  const p = usePlanner()
  const [view, setView] = useState(start)
  const Part = PARTS[view]
  const label = useMemo(() => VIEWS.find(([k]) => k === view)[1], [view])
  return (
    <div className="bp">
      <div className="bp-head">
        <h1>{label}</h1>
        <span className="muted small" role="status">{p.saving ? 'Stoor…' : p.rows ? 'Alles gestoor' : ''}</span>
        {p.rows && <Downloads pdf={() => plannerPdf(view, p.exportRows(view), invitations)} excel={() => exportList(view, p.exportRows(view), invitations)} />}
      </div>
      <label className="bp-pick">
        <span className="sr-only">Kies ’n afdeling</span>
        <select value={view} onChange={(e) => setView(e.target.value)}>{VIEWS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </label>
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
