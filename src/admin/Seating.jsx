import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as api from '../lib/api'
import Downloads from './Downloads'
import { exportSeating } from './excel'
import { seatingPdf } from './pdf'
import {
  TABLE_TYPES, OBJECTS, DEFAULT_ROOM, CHAIR_R, isTable, sizeOf, chairs, clampToRoom, findSpot, nextTableNumber,
  sortTables, buildPeople, seatRow, occupancy, place, autoFill, diff,
} from '../lib/seating'

const EMPTY = { items: [], seats: {}, room: DEFAULT_ROOM }
const STATUS = { kom: 'Kom', wag: 'Nog nie geantwoord nie', nee: 'Kom nie meer nie' }
const metres = (cm) => (cm / 100).toLocaleString('af-ZA', { maximumFractionDigits: 2 })
const stoele = (n) => `${n} ${n === 1 ? 'stoel' : 'stoele'}`
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
const tone = (p) => (p.status === 'nee' ? 'nee' : p.extra ? 'ekstra' : p.kind === 'kind' ? 'kind' : p.status === 'wag' ? 'wag' : 'kom')

// ---------- Data: laai, stoor in volgorde, ontdoen ----------

function usePlan() {
  const [plan, setPlan] = useState(null)
  const [past, setPast] = useState([])
  const [future, setFuture] = useState([])
  const [pending, setPending] = useState(0)
  const [error, setError] = useState('')
  const cur = useRef(EMPTY)
  const queue = useRef(Promise.resolve())
  const epoch = useRef(0)

  const load = useCallback(async () => {
    const p = await api.getSeating()
    cur.current = p
    setPlan(p)
    setPast([])
    setFuture([])
  }, [])
  useEffect(() => { load().catch((e) => setError(e.message)) }, [load])

  const apply = (next) => {
    const d = diff(cur.current, next)
    cur.current = next
    setPlan(next)
    const mine = epoch.current
    setPending((n) => n + 1)
    queue.current = queue.current.then(async () => {
      try {
        if (mine === epoch.current) await api.saveSeating(d)
      } catch (e) {
        // Wys weer wat werklik gestoor is, eerder as 'n plan wat net op hierdie skerm bestaan
        epoch.current++
        setError(`Die laaste verandering kon nie gestoor word nie, so die plan is herlaai. (${e.message})`)
        await load().catch(() => {})
      } finally {
        setPending((n) => n - 1)
      }
    })
  }
  const commit = (patch) => {
    setError('')
    const prev = cur.current
    setPast((h) => [...h.slice(-49), prev])
    setFuture([])
    apply({ ...prev, ...patch })
  }
  const undo = () => {
    if (!past.length) return
    const now = cur.current // vas voordat apply() dit verander
    setFuture((f) => [now, ...f])
    setPast((h) => h.slice(0, -1))
    apply(past[past.length - 1])
  }
  const redo = () => {
    if (!future.length) return
    const now = cur.current
    setPast((h) => [...h, now])
    setFuture((f) => f.slice(1))
    apply(future[0])
  }
  return { plan, commit, undo, redo, canUndo: past.length > 0, canRedo: future.length > 0, saving: pending > 0, error }
}

// ---------- Vloerplan ----------

function Item({ item, occ, picked, selected, armed, layout }) {
  const { w, h } = sizeOf(item)
  const rot = ((item.rotation % 360) + 360) % 360
  // Hou skrif leesbaar: draai saam met die tafel, maar nooit onderstebo nie
  const textRot = item.type === 'rond' || item.type === 'vierkant' ? -rot : rot > 90 && rot <= 270 ? 180 : 0
  const table = isTable(item)
  const used = occ?.chairs.size || 0
  const babies = occ?.babies.length || 0
  const narrow = !table && w < 110 && h > w
  const labelRot = narrow ? -90 : textRot
  const room = narrow ? h : w
  const size = Math.min(table ? 25 : 34, (room / Math.max(4, item.name.length)) * 1.75)
  return (
    <g transform={`translate(${item.x} ${item.y}) rotate(${rot})`} className={`sp-item ${table ? 'sp-table' : 'sp-object'} ${selected ? 'on' : ''}`} data-item={item.id}>
      <g className="sp-top">
        {item.type === 'rond' ? <circle r={w / 2} /> : <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={table ? 6 : 10} />}
        <g transform={`rotate(${labelRot})`}>
          <text y={table ? -3 : 0} className="sp-name" style={{ fontSize: size }} dominantBaseline={table ? 'auto' : 'central'}>{item.name}</text>
          {table && (
            <text y="21" className={`sp-count ${used >= item.seats ? 'full' : ''}`}>
              {used}/{item.seats}{babies ? ` +${babies} baba${babies > 1 ? 's' : ''}` : ''}{item.is_kids ? ' · kinders' : ''}
            </text>
          )}
        </g>
      </g>
      {chairs(item).map((c, k) => {
        const p = occ?.chairs.get(k)
        const a = (((rot + c.a) % 360) + 360) % 360
        const flip = a > 90 && a < 270
        return (
          <g
            key={k}
            transform={`translate(${c.x} ${c.y})`}
            className={`sp-seat ${p ? tone(p) : 'oop'} ${p && picked.has(p.id) ? 'picked' : ''} ${armed && !p ? 'armed' : ''}`}
            data-seat={k}
            data-person={p?.id}
          >
            <title>{p ? `${p.name} · ${STATUS[p.status]}` : `Stoel ${k + 1}: oop`}</title>
            <circle r={CHAIR_R} />
            <text transform={`rotate(${-rot})`} className="sp-num">{p ? `${p.first[0]}${p.last ? p.last.split(/\s+/).pop()[0] : ''}` : k + 1}</text>
            {p && !layout && (
              <text transform={`rotate(${c.a}) translate(${CHAIR_R + 6} 0) ${flip ? 'rotate(180)' : ''}`} style={{ textAnchor: flip ? 'end' : 'start' }} className="sp-who">{clip(p.short, 9)}</text>
            )}
          </g>
        )
      })}
    </g>
  )
}

function snapTo(item, others) {
  // Skuif teenaan of in lyn met 'n ander tafel as dit naby genoeg is (vir aaneenlopende rye)
  const { w, h } = sizeOf(item)
  const side = item.rotation % 180 !== 0
  const [W, H] = side ? [h, w] : [w, h]
  let { x, y } = item
  let bx = 25
  let by = 25
  for (const o of others) {
    if (Math.abs(o.x - item.x) > 700 && Math.abs(o.y - item.y) > 700) continue
    const s = sizeOf(o)
    const [oW, oH] = o.rotation % 180 !== 0 ? [s.h, s.w] : [s.w, s.h]
    const along = Math.abs(o.y - item.y) < 40
    for (const t of [o.x, ...(along ? [o.x + (oW + W) / 2, o.x - (oW + W) / 2] : [])]) if (Math.abs(t - item.x) < bx) { bx = Math.abs(t - item.x); x = t }
    const up = Math.abs(o.x - item.x) < 40
    for (const t of [o.y, ...(up ? [o.y + (oH + H) / 2, o.y - (oH + H) / 2] : [])]) if (Math.abs(t - item.y) < by) { by = Math.abs(t - item.y); y = t }
  }
  return { ...item, x: Math.round(x), y: Math.round(y) }
}

function FloorPlan({ plan, occ, picked, selectedId, layout, zoom, onItem, onMove, onDragPerson }) {
  const svg = useRef(null)
  const [drag, setDrag] = useState(null)
  const { room } = plan
  // As die plan breër as die skerm is, begin by die eerste tafel
  useEffect(() => {
    const box = svg.current.parentElement
    const left = Math.min(...plan.items.filter(isTable).map((i) => i.x - sizeOf(i).w / 2))
    if (Number.isFinite(left) && box.scrollWidth > box.clientWidth + 20) box.scrollLeft = (left - 40) * zoom
    // net wanneer die plan oopmaak
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const items = drag ? plan.items.map((i) => (i.id === drag.item.id ? drag.item : i)) : plan.items

  const down = (e) => {
    const g = e.target.closest('[data-item]')
    if (!g || e.button) return
    const item = plan.items.find((i) => i.id === g.dataset.item)
    if (layout) {
      e.preventDefault()
      const k = room.w / svg.current.getBoundingClientRect().width
      const start = { x: e.clientX, y: e.clientY }
      let last = item
      let moved = false
      const move = (ev) => {
        const dx = (ev.clientX - start.x) * k
        const dy = (ev.clientY - start.y) * k
        if (!moved && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 4) return
        moved = true
        const raw = { ...item, x: item.x + dx, y: item.y + dy }
        last = clampToRoom(isTable(item) ? snapTo(raw, plan.items.filter((o) => o.id !== item.id && isTable(o))) : raw, room)
        setDrag({ item: last })
      }
      const end = (ev) => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', end)
        window.removeEventListener('pointercancel', end)
        setDrag(null)
        if (moved && ev.type === 'pointerup') onMove(last)
        else if (!moved) onItem(item, null, null)
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', end)
      window.addEventListener('pointercancel', end)
      return
    }
    const id = e.target.closest('[data-person]')?.dataset.person
    if (id) onDragPerson(e, [id])
  }
  const click = (e) => {
    if (layout) return
    const g = e.target.closest('[data-item]')
    if (!g) return
    const seat = e.target.closest('[data-seat]')
    onItem(plan.items.find((i) => i.id === g.dataset.item), seat ? Number(seat.dataset.seat) : null, seat?.dataset.person || null)
  }

  return (
    <div className={`sp-scroll ${layout ? 'layout' : ''}`}>
      <svg ref={svg} viewBox={`-6 -6 ${room.w + 12} ${room.h + 12}`} style={{ width: room.w * zoom }} className="sp-svg" onPointerDown={down} onClick={click} role="img" aria-label="Vloerplan van die onthaal">
        <rect width={room.w} height={room.h} className="sp-room" />
        {(room.zones || []).map((z) => (
          <g key={z.name} className={`sp-zone ${z.tone}`}>
            <rect y={z.y} width={room.w} height={z.h} />
            <text x={room.w - 20} y={z.y + z.h - 20}>{z.name}</text>
          </g>
        ))}
        <rect width={room.w} height={room.h} className="sp-wall" />
        {[...items].sort((a, b) => isTable(a) - isTable(b)).map((i) => (
          <Item key={i.id} item={i} occ={occ.get(i.id)} picked={picked} selected={selectedId === i.id} armed={picked.size > 0} layout={layout} />
        ))}
        {(room.poles || []).map((p) => <circle key={p.x} cx={p.x} cy={p.y} r="16" className="sp-pole"><title>Steunpilaar</title></circle>)}
      </svg>
    </div>
  )
}

// ---------- Lys en paneel per tafel ----------

function TableCard({ item, occ, picked, onSeat }) {
  const used = occ?.chairs.size || 0
  return (
    <div className={`sp-card ${used >= item.seats ? 'full' : ''}`} data-item={item.id}>
      <h3>{item.name}</h3>
      <p className="sp-card-count">{used} van {item.seats} stoele{item.is_kids ? ' · kindertafel' : ''}</p>
      <ol>
        {Array.from({ length: item.seats }, (_, k) => {
          const p = occ?.chairs.get(k)
          return (
            <li key={k} data-seat={k}>
              <button className={`${p ? tone(p) : 'oop'} ${p && picked.has(p.id) ? 'picked' : ''}`} onClick={() => onSeat(item, k, p?.id || null)}>
                {p ? p.name : 'Oop'}{p?.kind === 'kind' && <small className="tag">kind</small>}{p?.status === 'nee' && <small className="tag tag-no">kom nie</small>}
              </button>
            </li>
          )
        })}
      </ol>
      {occ?.babies.length > 0 && (
        <p className="sp-babies">
          Babas (geen stoel nie):{' '}
          {occ.babies.map((b) => <button key={b.id} className={`link-btn ${picked.has(b.id) ? 'picked' : ''}`} onClick={() => onSeat(item, null, b.id)}>{b.name}</button>)}
        </p>
      )}
    </div>
  )
}

function Num({ label, value, onSave, min = 0, max = 99, step = 1, placeholder }) {
  const [v, setV] = useState(value ?? '')
  useEffect(() => setV(value ?? ''), [value])
  const save = () => {
    if (v === '' && placeholder) return value != null && onSave(null)
    const n = Number(String(v).replace(',', '.'))
    if (v === '' || !Number.isFinite(n)) return setV(value ?? '')
    const c = Math.min(max, Math.max(min, n))
    setV(c)
    if (c !== value) onSave(c)
  }
  return (
    <label className="field">
      <span>{label}</span>
      <input type="number" inputMode="decimal" value={v} min={min} max={max} step={step} placeholder={placeholder} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
    </label>
  )
}

function ItemEditor({ item, onChange, onRemove }) {
  const [name, setName] = useState(item.name)
  useEffect(() => setName(item.name), [item.id, item.name])
  const saveName = () => (name.trim() ? name.trim() !== item.name && onChange({ name: name.trim() }) : setName(item.name))
  const size = sizeOf(item)
  const cm = (v) => (v == null ? null : Math.round(v * 100))
  return (
    <div className="sp-editor">
      <label className="field">
        <span>Naam</span>
        <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} onBlur={saveName} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
      </label>
      {isTable(item) && <Num label="Sitplekke" value={item.seats} min={1} max={60} onSave={(n) => onChange({ seats: Math.round(n) })} />}
      <Num label={item.type === 'rond' ? 'Deursnee (m)' : 'Lengte (m)'} value={size.w / 100} min={0.3} max={40} step={0.01} onSave={(n) => onChange({ w: cm(n) })} />
      {item.type !== 'rond' && <Num label="Breedte (m)" value={size.h / 100} min={0.3} max={40} step={0.01} onSave={(n) => onChange({ h: cm(n) })} />}
      {isTable(item) && (
        <div className="checks">
          {item.type === 'lank' && <label><input type="checkbox" checked={item.ends} onChange={(e) => onChange({ ends: e.target.checked })} /> Stoele aan die koppe</label>}
          <label><input type="checkbox" checked={item.is_kids} onChange={(e) => onChange({ is_kids: e.target.checked })} /> Kindertafel</label>
        </div>
      )}
      <div className="sp-editor-actions">
        {item.type !== 'rond' && <button className="btn btn-outline btn-small" onClick={() => onChange({ rotation: (item.rotation + 90) % 360 })}>Draai</button>}
        <button className="btn btn-ghost-dark btn-small" onClick={onRemove}>Verwyder</button>
      </div>
    </div>
  )
}

// ---------- Dialoë ----------

function Modal({ title, children, onClose }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal sp-modal" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  )
}

function AddDialog({ onAdd, onClose }) {
  const [kind, setKind] = useState('lank')
  const [seats, setSeats] = useState(12)
  const [count, setCount] = useState(1)
  const [name, setName] = useState('')
  const object = OBJECTS.find((o) => o[0] === kind)
  const pick = (k) => {
    setKind(k)
    const t = TABLE_TYPES.find((x) => x[0] === k)
    if (t) setSeats(t[2])
    if (t?.[0] === 'hooftafel' || !t) setCount(1)
  }
  const submit = (e) => {
    e.preventDefault()
    const n = Math.min(30, Math.max(1, Math.round(Number(count)) || 1))
    if (object) onAdd({ type: 'voorwerp', name: name.trim() || object[0], seats: 0, w: object[1], h: object[2] }, 1)
    else onAdd({ type: kind, name: name.trim(), seats: Math.min(60, Math.max(1, Math.round(Number(seats)) || 1)) }, n)
  }
  return (
    <Modal title="Voeg by" onClose={onClose}>
      <form onSubmit={submit}>
        <h3>Tafels</h3>
        <div className="sp-choices">{TABLE_TYPES.map(([k, l]) => <button type="button" key={k} className={`chip ${kind === k ? 'active' : ''}`} onClick={() => pick(k)}>{l}</button>)}</div>
        <h3>Ander goed in die area</h3>
        <div className="sp-choices">{OBJECTS.map(([k]) => <button type="button" key={k} className={`chip ${kind === k ? 'active' : ''}`} onClick={() => pick(k)}>{k}</button>)}</div>
        <div className="form-grid sp-add-fields">
          {!object && <label className="field"><span>Sitplekke per tafel</span><input type="number" min="1" max="60" value={seats} onChange={(e) => setSeats(e.target.value)} /></label>}
          {!object && kind !== 'hooftafel' && <label className="field"><span>Hoeveel tafels?</span><input type="number" min="1" max="30" value={count} onChange={(e) => setCount(e.target.value)} /></label>}
          <label className="field"><span>Naam (opsioneel)</span><input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder={object ? object[0] : kind === 'hooftafel' ? 'Hooftafel' : 'Tafel 1, 2, 3…'} /></label>
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Kanselleer</button>
          <button className="btn btn-primary">Voeg by</button>
        </div>
      </form>
    </Modal>
  )
}

// ---------- Bladsy ----------

export default function Seating({ invitations, reload }) {
  const { plan, commit, undo, redo, canUndo, canRedo, saving, error } = usePlan()
  const [picked, setPicked] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [view, setView] = useState('plan')
  const [layout, setLayout] = useState(false)
  const [zoom, setZoom] = useState(null)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('alle')
  const [dialog, setDialog] = useState(null)
  const [flash, setFlash] = useState('')
  const [ghost, setGhost] = useState(null)
  const [extra, setExtra] = useState('')
  const stage = useRef(null)
  const dragged = useRef(false)

  // Haal die jongste RSVP's wanneer die bladsy oopgaan
  useEffect(() => { reload() }, [reload])
  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(''), 5000)
    return () => clearTimeout(t)
  }, [flash])

  const ready = !!plan
  const roomW = plan?.room.w
  const fit = useCallback(() => {
    if (stage.current && roomW) setZoom(Math.max(0.36, (stage.current.clientWidth - 4) / roomW))
  }, [roomW])
  useEffect(() => { fit() }, [ready, fit])

  const p = plan || EMPTY
  const people = useMemo(() => buildPeople(invitations, p.seats), [invitations, p.seats])
  const occ = useMemo(() => occupancy(p.seats, people), [p.seats, people])
  const byId = useMemo(() => new Map(people.map((x) => [x.id, x])), [people])
  const pickedSet = useMemo(() => new Set(picked), [picked])
  if (!plan) return <p className={error ? 'error' : ''}>{error || 'Laai…'}</p>

  const tables = sortTables(p.items)
  const selected = p.items.find((i) => i.id === selectedId)
  const has = (x) => !!p.seats[x.id]?.item_id && p.items.some((i) => i.id === p.seats[x.id].item_id)
  const unseated = people.filter((x) => !has(x))
  const gone = people.filter((x) => x.status === 'nee')
  const needChair = people.filter((x) => x.kind !== 'baba' && x.status !== 'nee')
  const capacity = tables.reduce((n, t) => n + t.seats, 0)
  const seated = needChair.filter(has).length
  const noChair = needChair.length - seated
  const babies = people.filter((x) => x.kind === 'baba' && x.status !== 'nee')
  const babiesOut = babies.filter((x) => !has(x)).length
  const chairsUsed = [...occ.values()].reduce((n, t) => n + t.chairs.size, 0)
  const confirmed = needChair.filter((x) => x.status === 'kom').length

  const s = q.trim().toLowerCase()
  const shown = unseated.filter((x) => (filter === 'alle' || x.status === filter) && (!s || x.name.toLowerCase().includes(s) || x.household.toLowerCase().includes(s)))
  const found = s ? people.filter((x) => has(x) && (x.name.toLowerCase().includes(s) || x.household.toLowerCase().includes(s))) : []
  const groups = [...shown.reduce((m, x) => m.set(x.groupId, [...(m.get(x.groupId) || []), x]), new Map()).values()].sort((a, b) => a[0].household.localeCompare(b[0].household, 'af'))

  const seatPeople = (ids, item, at) => {
    const group = ids.map((id) => byId.get(id)).filter(Boolean)
    if (!group.length || !isTable(item)) return
    const r = place(p.seats, people, group, item, at)
    setPicked([])
    if (r.left.length === group.length) return setFlash(`${item.name} is vol.`)
    commit({ seats: r.seats })
    if (r.left.length) setFlash(`${item.name} is nou vol. Nog sonder plek hier: ${r.left.map((x) => x.name).join(', ')}.`)
  }
  const unseat = (ids) => {
    commit({ seats: { ...p.seats, ...Object.fromEntries(ids.map((id) => [id, seatRow(byId.get(id))])) } })
    setPicked([])
  }
  const onItem = (item, seat, personId) => {
    if (dragged.current) return
    if (layout) return setSelectedId(item.id)
    if (picked.length && !(picked.length === 1 && picked[0] === personId)) {
      if (!isTable(item)) return
      return seatPeople(picked, item, seat)
    }
    if (personId) return setPicked(picked.includes(personId) ? [] : [personId])
    setSelectedId(item.id === selectedId ? null : item.id)
  }

  // Sleep met die muis. Op 'n foon word getik in plaas van gesleep, sodat 'n mens nog kan rol.
  const startDrag = (e, ids) => {
    if (e.pointerType === 'touch' || e.button) return
    const from = { x: e.clientX, y: e.clientY }
    let on = false
    const label = ids.length > 1 ? `${ids.length} mense` : byId.get(ids[0])?.name
    const move = (ev) => {
      if (!on && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < 6) return
      on = true
      dragged.current = true
      ev.preventDefault()
      setGhost({ x: ev.clientX, y: ev.clientY, label })
    }
    const end = (ev) => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
      setGhost(null)
      if (!on) return
      setTimeout(() => { dragged.current = false }, 0)
      if (ev.type !== 'pointerup') return
      const el = document.elementFromPoint(ev.clientX, ev.clientY)
      const item = p.items.find((i) => i.id === el?.closest('[data-item]')?.dataset.item)
      if (item) {
        const seat = el.closest('[data-seat]')
        seatPeople(ids, item, seat ? Number(seat.dataset.seat) : null)
      } else if (el?.closest('.sp-side') && ids.some((id) => has(byId.get(id)))) unseat(ids)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }
  const pick = (ids) => {
    if (dragged.current) return
    setLayout(false)
    const off = ids.length === picked.length && ids.every((i) => picked.includes(i))
    setPicked(off ? [] : ids)
    // Op 'n foon lê die plan onder die lys
    if (!off && window.innerWidth <= 900) stage.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const changeItem = (item, patch) => {
    const next = clampToRoom({ ...item, ...patch }, p.room)
    const seats = { ...p.seats }
    // Minder stoele: wie op 'n stoel sit wat weg is, gaan terug na die lys
    const off = Object.values(seats).filter((x) => x.item_id === item.id && x.seat != null && x.seat >= next.seats)
    for (const x of off) seats[x.id] = { ...x, item_id: null, seat: null }
    commit({ items: p.items.map((i) => (i.id === item.id ? next : i)), ...(off.length ? { seats } : {}) })
    const names = off.map((x) => byId.get(x.id)?.name).filter(Boolean)
    if (names.length) setFlash(`Terug na die lys: ${names.join(', ')}.`)
  }
  const removeItem = (item) => {
    const n = isTable(item) ? (occ.get(item.id)?.chairs.size || 0) + (occ.get(item.id)?.babies.length || 0) : 0
    if (!window.confirm(`Verwyder ${item.name}?${n ? ` ${n} ${n === 1 ? 'gas gaan' : 'gaste gaan'} terug na die lys sonder plek.` : ''}`)) return
    const seats = { ...p.seats }
    for (const x of Object.values(seats)) if (x.item_id === item.id) seats[x.id] = { ...x, item_id: null, seat: null }
    commit({ items: p.items.filter((i) => i.id !== item.id), seats })
    setSelectedId(null)
    setFlash(`${item.name} is verwyder. Kliek "Ontdoen" as dit ’n fout was.`)
  }
  const addItems = (base, count) => {
    const items = [...p.items]
    let crowded = false
    let last = null
    for (let k = 0; k < count; k++) {
      const name = base.name ? (count > 1 ? `${base.name} ${k + 1}` : base.name) : base.type === 'hooftafel' ? 'Hooftafel' : `Tafel ${nextTableNumber(items)}`
      const item = { id: crypto.randomUUID(), ends: false, is_kids: false, w: null, h: null, rotation: 0, ...base, name }
      // Die onthaal se tafels is 1.83 m x 0.76 m met 6 sitplekke, en word teen mekaar gestoot
      if (base.type === 'lank' && base.seats % 6 === 0) Object.assign(item, { w: (base.seats / 6) * 183, h: 76 })
      const spot = findSpot(item, items, p.room)
      crowded ||= !spot.found
      last = { ...item, x: spot.x, y: spot.y }
      items.push(last)
    }
    commit({ items })
    setDialog(null)
    setView('plan')
    setLayout(true)
    setPicked([])
    setSelectedId(last.id)
    setFlash(crowded ? 'Daar is nie genoeg oop spasie nie, so van die nuwe goed lê in die middel. Sleep dit na waar jy dit wil hê.' : 'Bygevoeg. Sleep dit na waar jy dit wil hê.')
  }
  const fill = (who) => {
    const group = unseated.filter((x) => who === 'alle' || x.status === 'kom')
    const r = autoFill(p.seats, people, p.items, group)
    setDialog(null)
    commit({ seats: r.seats })
    setFlash(r.left.length ? `${group.length - r.left.length} mense geplaas. Vir ${r.left.length} was daar nie meer plek nie.` : `Al ${group.length} mense is geplaas.`)
  }
  const clearAll = () => {
    if (!window.confirm(`Maak alle stoele leeg? ${chairsUsed} mense verloor hul plek.`)) return
    const seats = Object.fromEntries(Object.values(p.seats).map((x) => [x.id, x.item_id ? { ...x, item_id: null, seat: null } : x]))
    commit({ seats })
    setDialog(null)
    setFlash('Alle sitplekke is leeg. Kliek "Ontdoen" as dit ’n fout was.')
  }
  const addExtra = (e) => {
    e.preventDefault()
    const label = extra.trim()
    if (!label) return
    const id = crypto.randomUUID()
    commit({ seats: { ...p.seats, [id]: { id, guest_id: null, label, item_id: null, seat: null } } })
    setExtra('')
    setPicked([id])
  }
  const removeExtra = (id) => {
    if (!window.confirm(`Verwyder ${byId.get(id)?.name} van die lys?`)) return
    const seats = { ...p.seats }
    delete seats[id]
    commit({ seats })
    setPicked([])
  }

  const one = picked.length === 1 ? byId.get(picked[0]) : null
  const seatName = (x) => {
    const row = p.seats[x.id]
    const t = p.items.find((i) => i.id === row?.item_id)
    return t ? `${t.name}${row.seat == null ? '' : `, stoel ${row.seat + 1}`}` : ''
  }

  return (
    <div className="sp">
      <h1 className="sp-print-title">{view === 'plan' ? 'Tafelplassing' : 'Gaste per tafel'}: Tharina &amp; Jeroen, 6 Februarie 2027</h1>
      <div className="stats sp-stats">
        <div className="stat"><span className="stat-n">{needChair.length}</span><span className="stat-l">Benodig ’n stoel ({confirmed} bevestig)</span></div>
        <div className="stat good"><span className="stat-n">{seated}</span><span className="stat-l">Geplaas</span></div>
        <div className="stat warn"><span className="stat-n">{noChair}</span><span className="stat-l">Nog sonder stoel</span></div>
        {babies.length > 0 && <div className="stat"><span className="stat-n">{babies.length - babiesOut}/{babies.length}</span><span className="stat-l">Babas geplaas (waentjie, geen stoel)</span></div>}
        <div className="stat"><span className="stat-n">{capacity}</span><span className="stat-l">Stoele by {tables.length} tafels</span></div>
        <div className="stat"><span className="stat-n">{capacity - chairsUsed}</span><span className="stat-l">Oop stoele</span></div>
      </div>
      {needChair.length > capacity && (
        <p className="warn sp-note">
          {confirmed > capacity
            ? `Daar is ${stoele(confirmed - capacity)} te min vir die gaste wat reeds bevestig het.`
            : `As almal kom wat nog kan kom, is daar ${stoele(needChair.length - capacity)} te min. ${confirmed} het reeds bevestig.`}
        </p>
      )}
      {gone.length > 0 && (
        <p className="error sp-note">
          {gone.map((x) => x.name).join(', ')} {gone.length > 1 ? 'kom nie meer nie, maar sit nog by tafels.' : 'kom nie meer nie, maar sit nog by ’n tafel.'}{' '}
          <button className="link-btn" onClick={() => unseat(gone.map((x) => x.id))}>Haal af</button>
        </p>
      )}
      {error && <p className="error sp-note">{error}</p>}

      <div className="toolbar sp-tools">
        <button className={`chip ${view === 'plan' ? 'active' : ''}`} onClick={() => setView('plan')}>Vloerplan</button>
        <button className={`chip ${view === 'lys' ? 'active' : ''}`} onClick={() => { setView('lys'); setLayout(false) }}>Lys per tafel</button>
        <span className="sp-sep" />
        <button className="chip" disabled={!canUndo} onClick={undo}>Ontdoen</button>
        <button className="chip" disabled={!canRedo} onClick={redo}>Herdoen</button>
        <small className="muted" aria-live="polite">{saving ? 'Stoor…' : canUndo ? 'Gestoor' : ''}</small>
        <span className="spacer" />
        <button className="btn btn-outline btn-small" onClick={() => setDialog('vul')}>Vul outomaties</button>
        <button className="btn btn-outline btn-small" onClick={() => setDialog('voeg')}>+ Tafel of area</button>
        <button className={`btn btn-small ${layout ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setLayout(!layout); setView('plan'); setPicked([]) }}>{layout ? 'Klaar geskuif' : 'Skuif tafels'}</button>
        <Downloads pdf={() => seatingPdf(p, occ, view === 'plan' ? stage.current.querySelector('.sp-svg') : null)} excel={() => exportSeating(invitations, p)} />
      </div>
      {flash && <p className="success sp-note" role="status">{flash}</p>}

      <div className="sp-main">
        <aside className="sp-side">
          <h2>Nog sonder plek ({noChair}{babiesOut ? ` en ${babiesOut} ${babiesOut === 1 ? 'baba' : 'babas'}` : ''})</h2>
          <input className="sp-search" placeholder="Soek naam…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="sp-choices">
            {[['alle', 'Almal'], ['kom', 'Kom'], ['wag', 'Wag nog']].map(([k, l]) => <button key={k} className={`chip ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>{l}</button>)}
          </div>
          <div className="sp-list">
            {groups.map((g) => (
              <div key={g[0].groupId} className="sp-group">
                {g.length > 1 && g[0].groupId !== 'ekstra' ? (
                  <button className="sp-family" onPointerDown={(e) => startDrag(e, g.map((x) => x.id))} onClick={() => pick(g.map((x) => x.id))}>{g[0].household} <small>kies al {g.length}</small></button>
                ) : (
                  <span className="sp-family">{g[0].household}</span>
                )}
                {g.map((x) => (
                  <button key={x.id} className={`sp-person ${tone(x)} ${pickedSet.has(x.id) ? 'picked' : ''}`} aria-pressed={pickedSet.has(x.id)} onPointerDown={(e) => startDrag(e, [x.id])} onClick={() => pick([x.id])}>
                    <i /> {x.plain || x.name}{x.kind !== 'volwassene' && <small className="tag">{x.kind}</small>}
                  </button>
                ))}
              </div>
            ))}
            {!groups.length && !found.length && <p className="muted small">{unseated.length ? 'Niemand pas by hierdie soektog nie.' : people.length ? 'Almal het ’n plek!' : 'Voer eers die gastelys in onder "Gaste & RSVP".'}</p>}
            {found.length > 0 && (
              <div className="sp-group">
                <span className="sp-family">Reeds geplaas</span>
                {found.map((x) => <button key={x.id} className={`sp-person ${tone(x)} ${pickedSet.has(x.id) ? 'picked' : ''}`} onPointerDown={(e) => startDrag(e, [x.id])} onClick={() => pick([x.id])}><i /> {x.name} <small className="muted">{seatName(x)}</small></button>)}
              </div>
            )}
          </div>
          <form className="sp-extra" onSubmit={addExtra}>
            <label htmlFor="sp-extra">Iemand wat nie op die gastelys is nie</label>
            <div><input id="sp-extra" value={extra} maxLength={60} placeholder="bv. Fotograaf" onChange={(e) => setExtra(e.target.value)} /><button className="btn btn-outline btn-small">Voeg by</button></div>
          </form>
        </aside>

        <div className="sp-stage" ref={stage}>
          <div hidden={view !== 'plan'}>
            <div className="sp-hint">
              <span>{layout ? 'Sleep ’n tafel of area om dit te skuif. Tik daarop om die naam, stoele of grootte te verander.' : 'Sleep ’n gas na ’n stoel of tafel, of tik eers op die gas en dan op die plek.'}</span>
              <span className="sp-zoom">
                <button className="chip" aria-label="Kleiner" onClick={() => setZoom((z) => Math.max(0.15, z / 1.25))}>−</button>
                <button className="chip" onClick={fit}>Pas</button>
                <button className="chip" aria-label="Groter" onClick={() => setZoom((z) => Math.min(2, z * 1.25))}>+</button>
              </span>
            </div>
            {zoom && <FloorPlan plan={p} occ={occ} picked={pickedSet} selectedId={selectedId} layout={layout} zoom={zoom} onItem={onItem} onMove={(i) => { commit({ items: p.items.map((o) => (o.id === i.id ? i : o)) }); setSelectedId(i.id) }} onDragPerson={startDrag} />}
            <div className="sp-legend">
              {[['kom', 'Kom'], ['wag', 'Nog nie geantwoord nie'], ['kind', 'Kind'], ['ekstra', 'Nie op gastelys nie'], ['oop', 'Oop stoel']].map(([k, l]) => <span key={k} className={k}><i /> {l}</span>)}
              {layout && <button className="link-btn" onClick={() => setDialog('area')}>Verander die area se grootte</button>}
            </div>
            {selected && (
              <div className="sp-panel admin-card">
                <button className="custom-close" aria-label="Maak toe" onClick={() => setSelectedId(null)}>×</button>
                {isTable(selected) && !layout && <TableCard item={selected} occ={occ.get(selected.id)} picked={pickedSet} onSeat={onItem} />}
                <ItemEditor key={selected.id} item={selected} onChange={(patch) => changeItem(selected, patch)} onRemove={() => removeItem(selected)} />
              </div>
            )}
          </div>
          <div className={`sp-cards ${view === 'lys' ? 'alone' : 'sp-only-print'}`}>
            {tables.map((t) => <TableCard key={t.id} item={t} occ={occ.get(t.id)} picked={pickedSet} onSeat={onItem} />)}
            {!tables.length && <p className="muted">Nog geen tafels nie.</p>}
          </div>
        </div>
      </div>

      {picked.length > 0 && (
        <div className="sp-bar" role="status">
          <span><strong>{one ? one.name : `${picked.length} mense`}</strong>{one && has(one) ? ` · ${seatName(one)}` : ''}<small>Tik op ’n stoel of tafel{one && has(one) ? ' om te skuif' : ''}</small></span>
          {picked.some((id) => byId.get(id) && has(byId.get(id))) && <button className="btn btn-light btn-small" onClick={() => unseat(picked)}>Haal van tafel af</button>}
          {one?.extra && !has(one) && <button className="btn btn-light btn-small" onClick={() => removeExtra(one.id)}>Vee uit</button>}
          <button className="btn btn-ghost btn-small" onClick={() => setPicked([])}>Kanselleer</button>
        </div>
      )}
      {ghost && <div className="sp-ghost" style={{ left: ghost.x, top: ghost.y }}>{ghost.label}</div>}

      {dialog === 'voeg' && <AddDialog onAdd={addItems} onClose={() => setDialog(null)} />}
      {dialog === 'vul' && (
        <Modal title="Vul outomaties" onClose={() => setDialog(null)}>
          <p>Gaste wat nog nie ’n plek het nie, word by oop stoele geplaas. Gesinne bly bymekaar waar daar plek is, en kinders gaan na ’n kindertafel as jy een gemerk het. Wie reeds sit, bly waar hulle is.</p>
          <div className="sp-dialog-actions">
            <button className="btn btn-primary" disabled={!unseated.some((x) => x.status === 'kom')} onClick={() => fill('kom')}>Net wie bevestig het ({unseated.filter((x) => x.status === 'kom').length})</button>
            <button className="btn btn-outline" disabled={!unseated.length} onClick={() => fill('alle')}>Almal ({unseated.length})</button>
            <button className="btn btn-ghost-dark" disabled={!chairsUsed} onClick={clearAll}>Maak alle stoele leeg</button>
            <button className="link-btn" onClick={() => setDialog(null)}>Kanselleer</button>
          </div>
        </Modal>
      )}
      {dialog === 'area' && (
        <Modal title="Grootte van die area" onClose={() => setDialog(null)}>
          <div className="form-grid">
            {[['w', 'Lengte (m)'], ['h', 'Breedte (m)']].map(([k, l]) => (
              <Num key={k} label={l} value={p.room[k] / 100} min={5} max={100} step={0.1} onSave={(n) => {
                const room = { ...p.room, [k]: Math.round(n * 100) }
                commit({ room, items: p.items.map((i) => { const c = clampToRoom(i, room); return c.x === i.x && c.y === i.y ? i : c }) })
              }} />
            ))}
          </div>
          <p className="muted small">Nou {metres(p.room.w)} m × {metres(p.room.h)} m.</p>
          <div className="modal-actions"><button className="btn btn-primary" onClick={() => setDialog(null)}>Klaar</button></div>
        </Modal>
      )}
    </div>
  )
}
