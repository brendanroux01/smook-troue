// Tafelplassing: meetkunde en reëls, sonder enige UI. Alle mates is in sentimeter.
import { isPlaceholderName } from './codes'

export const TABLE_TYPES = [
  ['rond', 'Ronde tafel', 8],
  ['lank', 'Lang tafel', 12],
  ['vierkant', 'Vierkantige tafel', 8],
  ['hooftafel', 'Hooftafel (een kant)', 8],
]
export const OBJECTS = [
  ['Dansvloer', 500, 500],
  ['Kos', 400, 90],
  ['Kroeg', 300, 90],
  ['DJ', 200, 120],
  ['Koek', 100, 100],
  ['Geskenke', 150, 80],
  ['Ingang', 200, 50],
  ['Ander', 200, 100],
]
export const DEFAULT_ROOM = { w: 2000, h: 1500 }
export const isTable = (i) => i.type !== 'voorwerp'
export const CHAIR_R = 22
const CHAIR_GAP = 28
const PLACE = 60 // breedte per persoon

const longSides = (i) => {
  const ends = i.ends && i.seats >= 4
  const rest = i.seats - (ends ? 2 : 0)
  return { ends, top: Math.ceil(rest / 2), bottom: Math.floor(rest / 2) }
}
const squareSides = (n) => [0, 1, 2, 3].map((s) => Math.floor(n / 4) + ([0, 2, 1, 3].indexOf(s) < n % 4 ? 1 : 0))

export function autoSize(i) {
  if (i.type === 'rond') {
    const d = Math.max(90, Math.round((i.seats * PLACE) / Math.PI / 10) * 10)
    return { w: d, h: d }
  }
  if (i.type === 'lank') return { w: Math.max(120, longSides(i).top * PLACE), h: 90 }
  if (i.type === 'hooftafel') return { w: Math.max(150, i.seats * 65), h: 80 }
  if (i.type === 'vierkant') {
    const s = Math.max(90, Math.max(...squareSides(i.seats)) * 65)
    return { w: s, h: s }
  }
  return { w: 200, h: 100 }
}

export function sizeOf(i) {
  const a = autoSize(i)
  if (i.type === 'rond') return i.w ? { w: i.w, h: i.w } : a
  return { w: i.w || a.w, h: i.h || a.h }
}

// Stoele relatief tot die tafel se middelpunt; a = rigting weg van die tafel af (grade)
export function chairs(i) {
  if (!isTable(i)) return []
  const { w, h } = sizeOf(i)
  const row = (n, side) =>
    Array.from({ length: n }, (_, k) => {
      const t = (k + 0.5) / n - 0.5
      if (side === 0) return { x: t * w, y: -h / 2 - CHAIR_GAP, a: -90 }
      if (side === 1) return { x: w / 2 + CHAIR_GAP, y: t * h, a: 0 }
      if (side === 2) return { x: -t * w, y: h / 2 + CHAIR_GAP, a: 90 }
      return { x: -w / 2 - CHAIR_GAP, y: -t * h, a: 180 }
    })
  if (i.type === 'rond')
    return Array.from({ length: i.seats }, (_, k) => {
      const a = -90 + (k * 360) / i.seats
      const r = w / 2 + CHAIR_GAP
      return { x: r * Math.cos((a * Math.PI) / 180), y: r * Math.sin((a * Math.PI) / 180), a }
    })
  if (i.type === 'hooftafel') return row(i.seats, 0)
  if (i.type === 'vierkant') return squareSides(i.seats).flatMap((n, s) => row(n, s))
  const { ends, top, bottom } = longSides(i)
  return [...row(top, 0), ...(ends ? row(1, 1) : []), ...row(bottom, 2), ...(ends ? row(1, 3) : [])]
}

// Halwe breedte en hoogte wat die item in die saal opneem, stoele ingesluit
export function extent(i) {
  const { w, h } = sizeOf(i)
  const pad = isTable(i) ? CHAIR_GAP + CHAIR_R : 0
  const r = (i.rotation * Math.PI) / 180
  const c = Math.abs(Math.cos(r))
  const s = Math.abs(Math.sin(r))
  const W = w / 2 + pad
  const H = h / 2 + pad
  return i.type === 'rond' ? { x: W, y: W } : { x: W * c + H * s, y: W * s + H * c }
}

export function clampToRoom(i, room) {
  const e = extent(i)
  const fit = (v, half, max) => Math.round(half * 2 >= max ? max / 2 : Math.min(max - half, Math.max(half, v)))
  return { ...i, x: fit(i.x, e.x, room.w), y: fit(i.y, e.y, room.h) }
}

// Eerste oop plek in die saal (met loopruimte); as niks oop is nie, die middel
export function findSpot(item, items, room, gap = 60) {
  const e = extent(item)
  for (let y = e.y + 20; y <= room.h - e.y; y += 40)
    for (let x = e.x + 20; x <= room.w - e.x; x += 40)
      if (items.every((o) => {
        const f = extent(o)
        return Math.abs(o.x - x) >= e.x + f.x + gap || Math.abs(o.y - y) >= e.y + f.y + gap
      })) return { x: Math.round(x), y: Math.round(y), found: true }
  return { x: room.w / 2, y: room.h / 2, found: false }
}

export function nextTableNumber(items) {
  const used = new Set(items.map((i) => /^Tafel (\d+)$/i.exec(i.name.trim())?.[1]).filter(Boolean).map(Number))
  let n = 1
  while (used.has(n)) n++
  return n
}

export const sortTables = (items) =>
  items.filter(isTable).sort((a, b) =>
    (b.type === 'hooftafel') - (a.type === 'hooftafel') || a.name.localeCompare(b.name, 'af', { numeric: true }))

// Almal wat dalk 'n plek nodig het: { id, name, short, kind, household, groupId, status, extra }
// status: 'kom' | 'wag' (nog nie geantwoord nie) | 'nee' (kom nie, maar sit nog by 'n tafel)
export function buildPeople(invitations, seats) {
  const people = []
  for (const inv of invitations)
    for (const g of inv.guests) {
      const no = !inv.invited_reception || g.attending_reception === false
      if (no && !seats[g.id]?.item_id) continue
      people.push({
        id: g.id,
        name: isPlaceholderName(g.full_name) ? `${g.full_name} (${inv.household})` : g.full_name,
        plain: g.full_name,
        first: g.full_name.trim().split(/\s+/)[0],
        last: isPlaceholderName(g.full_name) ? '' : g.full_name.trim().split(/\s+/).slice(1).join(' '),
        kind: g.kind || 'volwassene',
        household: inv.household,
        groupId: inv.id,
        status: no ? 'nee' : g.attending_reception === true ? 'kom' : 'wag',
      })
    }
  for (const s of Object.values(seats))
    if (s.label)
      people.push({
        id: s.id, name: s.label, first: s.label.split(/\s+/)[0], last: s.label.split(/\s+/).slice(1).join(' '),
        kind: 'volwassene', household: 'Nie op die gastelys nie', groupId: 'ekstra', status: 'kom', extra: true,
      })
  const firsts = {}
  for (const p of people) firsts[p.first] = (firsts[p.first] || 0) + 1
  for (const p of people) p.short = firsts[p.first] > 1 && p.last ? `${p.first} ${p.last.split(/\s+/).pop()[0]}` : p.first
  return people
}

export const seatRow = (p, item_id = null, seat = null) =>
  p.extra ? { id: p.id, guest_id: null, label: p.name, item_id, seat } : { id: p.id, guest_id: p.id, label: null, item_id, seat }

// Net mense wat nog bestaan, beset 'n stoel
export function occupancy(seats, people) {
  const byId = new Map(people.map((p) => [p.id, p]))
  const occ = new Map()
  for (const s of Object.values(seats)) {
    const p = byId.get(s.id)
    if (!s.item_id || !p) continue
    if (!occ.has(s.item_id)) occ.set(s.item_id, { chairs: new Map(), babies: [] })
    const t = occ.get(s.item_id)
    if (s.seat == null) t.babies.push(p)
    else t.chairs.set(s.seat, p)
  }
  return occ
}
export const freeSeats = (item, occ) => Array.from({ length: item.seats }, (_, k) => k).filter((k) => !occ.get(item.id)?.chairs.has(k))

// Sit een of meer mense by 'n tafel, van stoel `at` af (of die eerste oop stoel).
// Babas kry nie 'n stoel nie. Gee { seats, left } terug; left = mense wat nie ingepas het nie.
export function place(seats, people, group, item, at = null) {
  const next = { ...seats }
  const onChair = group.filter((p) => p.kind !== 'baba')
  const left = []
  for (const p of group) if (p.kind === 'baba') next[p.id] = seatRow(p, item.id, null)
  if (at != null && onChair.length === 1) {
    const p = onChair[0]
    const there = occupancy(seats, people).get(item.id)?.chairs.get(at)
    if (there && there.id !== p.id) {
      // Ruil plekke; as die persoon nog nie gesit het nie, gaan die ander een terug na die lys
      const old = seats[p.id]
      next[there.id] = old?.item_id && old.seat != null ? seatRow(there, old.item_id, old.seat) : seatRow(there)
    }
    next[p.id] = seatRow(p, item.id, at)
    return { seats: next, left }
  }
  for (const p of onChair) if (next[p.id]?.item_id) next[p.id] = seatRow(p)
  const free = freeSeats(item, occupancy(next, people))
  const ordered = at == null ? free : [...free.filter((k) => k >= at), ...free.filter((k) => k < at)]
  for (const p of onChair) {
    if (ordered.length) next[p.id] = seatRow(p, item.id, ordered.shift())
    else {
      if (seats[p.id]?.item_id) next[p.id] = seats[p.id]
      left.push(p)
    }
  }
  return { seats: next, left }
}

// Vul oop stoele: gesinne bly bymekaar waar moontlik, kinders gaan na die kindertafel as daar een is.
// Die hooftafel word oorgeslaan, want dit kies die bruidspaar self.
export function autoFill(seats, people, items, group) {
  let cur = seats
  const left = []
  const tables = sortTables(items).filter((t) => t.type !== 'hooftafel')
  const free = (t) => freeSeats(t, occupancy(cur, people)).length
  const kidsTables = tables.filter((t) => t.is_kids)
  const normal = tables.filter((t) => !t.is_kids)
  const put = (list, t) => { cur = place(cur, people, list, t).seats }

  let rest = group
  for (const p of group.filter((x) => x.kind === 'kind')) {
    const t = kidsTables.find((k) => free(k) > 0)
    if (!t) break
    put([p], t)
    rest = rest.filter((x) => x !== p)
  }
  const families = [...rest.reduce((m, p) => m.set(p.groupId, [...(m.get(p.groupId) || []), p]), new Map()).values()]
  const need = (f) => f.filter((p) => p.kind !== 'baba').length
  families.sort((a, b) => need(b) - need(a))
  for (const f of families) {
    // Sit by familie wat reeds geplaas is as daar plek is, anders die tafel wat die beste pas
    const kin = normal.find((t) => free(t) >= need(f) && people.some((p) => p.groupId === f[0].groupId && p.groupId !== 'ekstra' && cur[p.id]?.item_id === t.id))
    const best = kin || normal.filter((t) => free(t) >= need(f)).sort((a, b) => free(a) - free(b))[0]
    if (best) { put(f, best); continue }
    let todo = [...f]
    while (todo.length) {
      const t = [...normal].sort((a, b) => free(b) - free(a))[0]
      const n = t ? free(t) : 0
      if (!n) break
      const chairsFor = todo.filter((p) => p.kind !== 'baba').slice(0, n)
      const batch = [...chairsFor, ...todo.filter((p) => p.kind === 'baba')]
      put(batch, t)
      todo = todo.filter((p) => !batch.includes(p))
    }
    left.push(...todo)
  }
  return { seats: cur, left }
}

// Wat moet gestoor word om van `a` na `b` te kom
export function diff(a, b) {
  const ai = new Map(a.items.map((i) => [i.id, i]))
  const bi = new Set(b.items.map((i) => i.id))
  return {
    items: b.items.filter((i) => ai.get(i.id) !== i),
    removeItems: a.items.filter((i) => !bi.has(i.id)).map((i) => i.id),
    seats: Object.values(b.seats).filter((s) => a.seats[s.id] !== s),
    removeSeats: Object.keys(a.seats).filter((id) => !b.seats[id]),
    room: a.room === b.room ? null : b.room,
  }
}
