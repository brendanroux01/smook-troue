import { supabase, DEMO, BUCKET, PLANNER_BUCKET } from './supabase'
import { normCode, COMPANION, isCompanionName, isChild, KIND_LABEL, kindFromName } from './codes'
import * as demo from './demo'
import { SEED } from './plannerSeed'

const fail = (error) => {
  if (error) throw new Error(error.message || String(error))
}

// ---------- Publiek ----------

export async function getSettings() {
  if (DEMO) return demo.getSettings()
  const { data, error } = await supabase.from('settings').select('rsvp_deadline, photo_upload_opens_at').eq('id', 1).single()
  fail(error)
  return data
}

export async function getInvitation(code) {
  if (DEMO) return demo.getInvitation(normCode(code))
  const { data, error } = await supabase.rpc('get_invitation', { p_code: normCode(code) })
  fail(error)
  return data
}

export async function submitRsvp(code, guests, phone, message) {
  const payload = guests.map((g) => ({
    id: g.id,
    attending_church: g.attending_church,
    attending_reception: g.attending_reception,
    ...(g.is_companion || isChild(g) ? { full_name: (g.name_input || '').trim() } : {}),
  }))
  if (DEMO) return demo.submitRsvp(normCode(code), payload, phone, message)
  const { data, error } = await supabase.rpc('submit_rsvp', {
    p_code: normCode(code),
    p_guests: payload,
    p_phone: phone,
    p_message: message,
  })
  fail(error)
  return data
}

export async function uploadPhoto(blob, ext, type, name, caption) {
  const path = `gaste/${crypto.randomUUID()}.${ext}`
  if (DEMO) return demo.uploadPhoto(path, blob, name, caption)
  const up = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: type, upsert: false })
  fail(up.error)
  const { error } = await supabase.rpc('register_photo', { p_path: path, p_name: name, p_caption: caption })
  fail(error)
}

async function withUrls(rows) {
  if (!rows.length) return rows
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrls(
    rows.map((r) => r.path),
    60 * 60 * 6,
  )
  fail(error)
  const map = new Map(data.map((d) => [d.path, d.signedUrl]))
  return rows.map((r) => ({ ...r, url: map.get(r.path) }))
}

export async function listApprovedPhotos() {
  if (DEMO) return demo.listPhotos('approved')
  const { data, error } = await supabase
    .from('photos')
    .select('id, path, uploader_name, caption, created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
  fail(error)
  return withUrls(data)
}

// ---------- Admin ----------

export async function getSession() {
  if (DEMO) return demo.getSession()
  const { data } = await supabase.auth.getSession()
  return data.session
}

export function onAuthChange(cb) {
  if (DEMO) return demo.onAuthChange(cb)
  const { data } = supabase.auth.onAuthStateChange((_e, session) => cb(session))
  return () => data.subscription.unsubscribe()
}

export async function signIn(email, password) {
  if (DEMO) return demo.signIn(email)
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  fail(error)
}

export async function signOut() {
  if (DEMO) return demo.signOut()
  await supabase.auth.signOut()
}

export async function sendPasswordReset(email) {
  if (DEMO) return
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/admin` })
  fail(error)
}

export async function updatePassword(password) {
  if (DEMO) return
  const { error } = await supabase.auth.updateUser({ password })
  fail(error)
}

export async function isAdmin() {
  if (DEMO) return true
  const { data, error } = await supabase.rpc('is_admin')
  fail(error)
  return !!data
}

export async function listInvitations() {
  if (DEMO) return demo.listInvitations()
  const { data, error } = await supabase
    .from('invitations')
    .select('*, guests(*)')
    .order('household')
  fail(error)
  return data.map((i) => ({ ...i, guests: [...i.guests].sort((a, b) => a.position - b.position) }))
}

export async function saveInvitation(inv) {
  if (DEMO) return demo.saveInvitation(inv)
  const fields = {
    code: normCode(inv.code),
    household: inv.household.trim(),
    invited_church: inv.invited_church,
    invited_reception: inv.invited_reception,
    notes: inv.notes || null,
    contact_phone: inv.contact_phone || null,
    message: inv.message || null,
    responded_at: inv.responded_at || null,
    updated_at: new Date().toISOString(),
  }
  let id = inv.id
  if (id) {
    const { error } = await supabase.from('invitations').update(fields).eq('id', id)
    fail(error)
  } else {
    const { data, error } = await supabase.from('invitations').insert(fields).select('id').single()
    fail(error)
    id = data.id
  }
  const keep = inv.guests.filter((g) => g.id).map((g) => g.id)
  let del = supabase.from('guests').delete().eq('invitation_id', id)
  if (keep.length) del = del.not('id', 'in', `(${keep.join(',')})`)
  fail((await del).error)
  const rows = inv.guests
    .filter((g) => g.full_name.trim() || g.is_companion || isChild(g))
    .map((g, i) => ({
      ...(g.id ? { id: g.id } : {}),
      invitation_id: id,
      full_name: g.full_name.trim() || (isChild(g) ? KIND_LABEL[g.kind] : COMPANION),
      is_companion: !!g.is_companion,
      kind: g.kind || 'volwassene',
      position: i,
      attending_church: g.attending_church ?? null,
      attending_reception: g.attending_reception ?? null,
      dietary: g.dietary || null,
    }))
  const existing = rows.filter((r) => r.id)
  const fresh = rows.filter((r) => !r.id)
  if (existing.length) fail((await supabase.from('guests').upsert(existing)).error)
  if (fresh.length) fail((await supabase.from('guests').insert(fresh)).error)
  return id
}

export async function deleteInvitation(id) {
  if (DEMO) return demo.deleteInvitation(id)
  fail((await supabase.from('invitations').delete().eq('id', id)).error)
}

export async function importInvitations(list) {
  if (DEMO) return demo.importInvitations(list)
  const invs = list.map((i) => ({
    code: i.code,
    household: i.household,
    invited_church: i.invited_church,
    invited_reception: i.invited_reception,
    notes: i.notes || null,
  }))
  const { data, error } = await supabase.from('invitations').insert(invs).select('id, code')
  fail(error)
  const idByCode = new Map(data.map((d) => [d.code, d.id]))
  const guests = list.flatMap((i) =>
    i.guests.map((gg, pos) => {
      const name = typeof gg === 'string' ? gg : gg.name
      const kind = (typeof gg === 'object' && gg.kind) || kindFromName(name)
      return { invitation_id: idByCode.get(i.code), full_name: isCompanionName(name) ? COMPANION : name, is_companion: isCompanionName(name), kind, position: pos }
    }),
  )
  if (guests.length) fail((await supabase.from('guests').insert(guests)).error)
  return data.length
}

export async function listPhotos(status) {
  if (DEMO) return demo.listPhotos(status)
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('status', status)
    .order('created_at', { ascending: false })
  fail(error)
  return withUrls(data)
}

export async function setPhotoStatus(id, status) {
  if (DEMO) return demo.setPhotoStatus(id, status)
  fail((await supabase.from('photos').update({ status, reviewed_at: new Date().toISOString() }).eq('id', id)).error)
}

export async function deletePhoto(photo) {
  if (DEMO) return demo.deletePhoto(photo.id)
  fail((await supabase.storage.from(BUCKET).remove([photo.path])).error)
  fail((await supabase.from('photos').delete().eq('id', photo.id)).error)
}

export async function updateSettings(patch) {
  if (DEMO) return demo.updateSettings(patch)
  fail((await supabase.from('settings').update({ ...patch, updated_at: new Date().toISOString() }).eq('id', 1)).error)
}

// ---------- Tafelplassing ----------

export async function getSeating() {
  const [items, seats, set] = DEMO
    ? await demo.getSeating()
    : await Promise.all([
        supabase.from('seating_items').select('id, type, name, seats, ends, is_kids, x, y, w, h, rotation').order('created_at'),
        supabase.from('seat_assignments').select('id, guest_id, label, item_id, seat'),
        supabase.from('settings').select('seating_room').eq('id', 1).single(),
      ])
  fail(items.error || seats.error || set.error)
  return {
    items: items.data,
    seats: Object.fromEntries(seats.data.map((s) => [s.id, s])),
    room: set.data.seating_room,
  }
}

// Volgorde maak saak: tafels eers, dan sitplekke, en eers daarna word ou tafels verwyder
export async function saveSeating(d) {
  if (DEMO) return demo.saveSeating(d)
  if (d.room) fail((await supabase.from('settings').update({ seating_room: d.room }).eq('id', 1)).error)
  if (d.items.length) fail((await supabase.from('seating_items').upsert(d.items)).error)
  if (d.removeSeats.length) fail((await supabase.from('seat_assignments').delete().in('id', d.removeSeats)).error)
  if (d.seats.length) fail((await supabase.from('seat_assignments').upsert(d.seats)).error)
  if (d.removeItems.length) fail((await supabase.from('seating_items').delete().in('id', d.removeItems)).error)
}

// ---------- Beplanner ----------

export async function listPlanner() {
  if (DEMO) return demo.listPlanner()
  const read = () => supabase.from('planner_items').select('id, list, section, title, done, position, data').order('position').limit(1000)
  let { data, error } = await read()
  fail(error)
  if (!data.length) {
    fail((await supabase.from('planner_items').upsert(SEED, { onConflict: 'id', ignoreDuplicates: true })).error)
    ;({ data, error } = await read())
    fail(error)
  }
  return data
}

export async function addPlannerItem(row) {
  if (DEMO) return demo.addPlannerItem(row)
  fail((await supabase.from('planner_items').insert(row)).error)
}

// Vaste rye uit die beginlys; wat reeds bestaan, bly soos dit is
export async function addPlannerSeed(rows) {
  if (DEMO) { for (const r of rows) await demo.addPlannerItem(r); return }
  fail((await supabase.from('planner_items').upsert(rows, { onConflict: 'id', ignoreDuplicates: true })).error)
}

export async function updatePlannerItem(id, patch) {
  if (DEMO) return demo.updatePlannerItem(id, patch)
  const { data, error } = await supabase.from('planner_items').update(patch).eq('id', id).select('id')
  fail(error)
  if (!data.length) throw new Error('Die item bestaan nie meer nie')
}

export async function deletePlannerItem(id) {
  if (DEMO) return demo.deletePlannerItem(id)
  fail((await supabase.from('planner_items').delete().eq('id', id)).error)
}

// Lêers by die Beplanner lê in 'n privaat bucket; net admins kan daarby uitkom
export async function uploadPlannerFile(blob, ext, type) {
  const path = `${crypto.randomUUID()}.${ext}`
  if (DEMO) return demo.uploadPlannerFile(path, blob)
  fail((await supabase.storage.from(PLANNER_BUCKET).upload(path, blob, { contentType: type, upsert: false })).error)
  return path
}

export async function plannerFileUrls(paths) {
  if (DEMO) return demo.plannerFileUrls(paths)
  const { data, error } = await supabase.storage.from(PLANNER_BUCKET).createSignedUrls(paths, 60 * 60 * 6)
  fail(error)
  return Object.fromEntries(data.map((d) => [d.path, d.signedUrl]))
}

export async function deletePlannerFiles(paths) {
  if (DEMO || !paths.length) return
  fail((await supabase.storage.from(PLANNER_BUCKET).remove(paths)).error)
}
