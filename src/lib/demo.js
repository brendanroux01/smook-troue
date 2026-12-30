import { isChild, KIND_LABEL, kindFromName } from './codes'
import { SEED } from './plannerSeed'
// Demo-modus: alles word net in die blaaier (localStorage) gestoor, vir toetsing sonder Supabase.
const KEY = 'smook-demo-v3'
const uid = () => crypto.randomUUID()

function seed() {
  const mk = (code, household, names, extra = {}) => ({
    id: uid(), code, household, invited_church: true, invited_reception: true,
    contact_phone: null, message: null, responded_at: null, notes: null, ...extra,
    guests: names.map((n, i) => ({ id: uid(), full_name: n, is_companion: n === 'Metgesel', kind: kindFromName(n), position: i, attending_church: null, attending_reception: null, dietary: null })),
  })
  const a = mk('DEMO24', 'Familie Botha', ['Jan Botha', 'Marie Botha'])
  const b = mk('ROUX77', 'Brendan Roux', ['Brendan Roux'])
  const d = mk('NEEF88', 'Neef Kobus', ['Kobus Smit', 'Metgesel'])
  const e = mk('KIND33', 'Familie van Dyk', ['Barend van Dyk', 'Annette van Dyk', 'Kind', 'Baba'])
  const c = mk('KERK55', 'Oom Piet en Tannie Sannie', ['Piet du Toit', 'Sannie du Toit'], { invited_reception: false })
  b.responded_at = new Date().toISOString(); b.contact_phone = '082 123 4567'
  b.guests[0].attending_church = true; b.guests[0].attending_reception = true; b.guests[0].dietary = 'Geen vark nie'
  return { settings: { rsvp_deadline: '2027-01-15', photo_upload_opens_at: '2026-12-01T00:00:00+02:00' }, invitations: [a, b, c, d, e], photos: [], session: null }
}

const save = (db) => localStorage.setItem(KEY, JSON.stringify(db))
const load = () => {
  try { const db = JSON.parse(localStorage.getItem(KEY)); if (db) return db } catch { /* begin oor */ }
  const db = seed(); save(db); return db
}
const clone = (x) => JSON.parse(JSON.stringify(x))
const listeners = new Set()

export const getSettings = async () => load().settings
export const updateSettings = async (p) => { const db = load(); Object.assign(db.settings, p); save(db) }

function pub(inv, db) {
  return {
    code: inv.code, household: inv.household, invited_church: inv.invited_church, invited_reception: inv.invited_reception,
    contact_phone: inv.contact_phone, message: inv.message, responded_at: inv.responded_at, rsvp_deadline: db.settings.rsvp_deadline,
    guests: inv.guests.map(({ id, full_name, is_companion, kind, attending_church, attending_reception }) => ({ id, full_name, is_companion: !!is_companion, kind: kind || 'volwassene', attending_church, attending_reception })),
  }
}

export async function getInvitation(code) {
  const db = load(); const inv = db.invitations.find((i) => i.code === code)
  return inv ? pub(inv, db) : null
}

export async function submitRsvp(code, guests, phone, message) {
  const db = load(); const inv = db.invitations.find((i) => i.code === code)
  if (!inv) throw new Error('Kode nie gevind nie')
  if (!phone?.trim()) throw new Error('Kontaknommer word benodig')
  for (const g of guests) {
    const t = inv.guests.find((x) => x.id === g.id); if (!t) continue
    t.attending_church = inv.invited_church ? g.attending_church : false
    t.attending_reception = inv.invited_reception ? g.attending_reception : false
    if ((t.is_companion || isChild(t)) && g.full_name?.trim()) t.full_name = g.full_name.trim()
  }
  inv.contact_phone = phone.trim(); inv.message = message?.trim() || null; inv.responded_at = new Date().toISOString()
  save(db); return pub(inv, db)
}

export async function uploadPhoto(path, blob, name, caption) {
  const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob) })
  const db = load()
  db.photos.unshift({ id: uid(), path, url, uploader_name: name || null, caption: caption || null, status: 'pending', created_at: new Date().toISOString() })
  try { save(db) } catch { throw new Error('Demo-stoorplek is vol') }
}

export const listPhotos = async (status) => load().photos.filter((p) => p.status === status)
export const setPhotoStatus = async (id, status) => { const db = load(); const p = db.photos.find((x) => x.id === id); if (p) { p.status = status; p.reviewed_at = new Date().toISOString() } save(db) }
export const deletePhoto = async (id) => { const db = load(); db.photos = db.photos.filter((p) => p.id !== id); save(db) }

export const getSession = async () => load().session
export function onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb) }
const emit = (s) => listeners.forEach((cb) => cb(s))
export async function signIn(email) { const db = load(); db.session = { user: { email } }; save(db); emit(db.session) }
export async function signOut() { const db = load(); db.session = null; save(db); emit(null) }

export const listInvitations = async () => clone(load().invitations).sort((a, b) => a.household.localeCompare(b.household))

export async function saveInvitation(inv) {
  const db = load()
  const row = { ...clone(inv), guests: inv.guests.filter((g) => g.full_name.trim() || g.is_companion || isChild(g)).map((g, i) => ({ attending_church: null, attending_reception: null, dietary: null, ...g, full_name: g.full_name.trim() || (isChild(g) ? KIND_LABEL[g.kind] : 'Metgesel'), is_companion: !!g.is_companion, kind: g.kind || 'volwassene', id: g.id || uid(), position: i })) }
  if (db.invitations.some((i) => i.code === row.code && i.id !== row.id)) throw new Error('Hierdie kode bestaan reeds')
  if (row.id) db.invitations = db.invitations.map((i) => (i.id === row.id ? { ...i, ...row } : i))
  else db.invitations.push({ ...row, id: uid() })
  save(db)
}

export const deleteInvitation = async (id) => { const db = load(); db.invitations = db.invitations.filter((i) => i.id !== id); save(db) }

export async function importInvitations(list) {
  const db = load()
  for (const i of list) {
    db.invitations.push({ id: uid(), code: i.code, household: i.household, invited_church: i.invited_church, invited_reception: i.invited_reception,
      notes: i.notes || null, contact_phone: null, message: null, responded_at: null,
      guests: i.guests.map((gg, p) => { const n = typeof gg === 'string' ? gg : gg.name; return { id: uid(), full_name: /^(metgesel|\+\s*1|vennoot|partner)\b/i.test(n) ? 'Metgesel' : n, is_companion: /^(metgesel|\+\s*1|vennoot|partner)\b/i.test(n), kind: (typeof gg === 'object' && gg.kind) || kindFromName(n), position: p, attending_church: null, attending_reception: null, dietary: null } }) })
  }
  save(db); return list.length
}

export async function getSeating() {
  const s = load().seating || { items: [], seats: [], room: { w: 2000, h: 1500 } }
  return [{ data: s.items }, { data: s.seats }, { data: { seating_room: s.room } }]
}
export async function saveSeating(d) {
  const db = load()
  const s = db.seating || { items: [], seats: [], room: { w: 2000, h: 1500 } }
  const merge = (old, upd, del) => [...old.filter((o) => !del.includes(o.id) && !upd.some((u) => u.id === o.id)), ...upd]
  db.seating = { items: merge(s.items, d.items, d.removeItems), seats: merge(s.seats, d.seats, d.removeSeats), room: d.room || s.room }
  save(db)
}

const planner = (db) => (db.planner ||= clone(SEED))
export async function listPlanner() { const db = load(); const p = planner(db); save(db); return clone(p).sort((a, b) => a.position - b.position) }
export async function addPlannerItem(row) { const db = load(); planner(db).push(clone(row)); save(db) }
export async function updatePlannerItem(id, patch) { const db = load(); Object.assign(planner(db).find((x) => x.id === id), clone(patch)); save(db) }
export async function deletePlannerItem(id) { const db = load(); db.planner = planner(db).filter((x) => x.id !== id); save(db) }
const dataUrl = (blob) => new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob) })
export async function uploadPlannerFile(path, blob) { const url = await dataUrl(blob); const db = load(); (db.files ||= {})[path] = url; save(db); return path }
export const plannerFileUrls = async (paths) => { const f = load().files || {}; return Object.fromEntries(paths.map((p) => [p, f[p]])) }
