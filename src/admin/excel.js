// Excel invoer en uitvoer (ExcelJS word eers gelaai wanneer dit nodig is)
import { rsvpLink, newCode, normCode, KIND_LABEL, kindFromName, kindFromText } from '../lib/codes'
import { buildPeople, occupancy, sortTables } from '../lib/seating'
import { num, fmtDay, fmtMoment, priority, PRIORITIES, decorStatus, DECOR_STATUS } from '../lib/planner'
import { EVENTS } from '../content'

const loadExcel = () => import('exceljs').then((m) => m.default || m)

function download(buffer, filename) {
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

const yn = (v) => (v === true ? 'Ja' : v === false ? 'Nee' : '')
const stamp = () => new Date().toISOString().slice(0, 10)

function styleHeader(ws) {
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4D47' } }
  ws.views = [{ state: 'frozen', ySplit: 1 }]
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: ws.columnCount } }
}

export async function downloadTemplate() {
  const ExcelJS = await loadExcel()
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Gastelys')
  ws.columns = [
    { header: 'Gesin / Paartjie', key: 'h', width: 30 },
    { header: 'Naam en van', key: 'n', width: 28 },
    { header: 'Tipe (Volwassene/Kind/Baba)', key: 't', width: 26 },
    { header: 'Kerk (Ja/Nee)', key: 'c', width: 14 },
    { header: 'Onthaal (Ja/Nee)', key: 'r', width: 16 },
    { header: 'Kode (opsioneel)', key: 'k', width: 16 },
    { header: 'Notas', key: 'x', width: 30 },
  ]
  ws.addRows([
    { h: 'Familie Botha', n: 'Jan Botha', c: 'Ja', r: 'Ja' },
    { h: 'Familie Botha', n: 'Marie Botha', c: 'Ja', r: 'Ja' },
    { h: 'Oom Piet en Tannie Sannie', n: 'Piet du Toit', c: 'Ja', r: 'Nee', x: 'Net kerk' },
    { h: 'Oom Piet en Tannie Sannie', n: 'Sannie du Toit', c: 'Ja', r: 'Nee' },
    { h: 'Neef Kobus', n: 'Kobus Smit', c: 'Ja', r: 'Ja' },
    { h: 'Neef Kobus', n: 'Metgesel', c: 'Ja', r: 'Ja', x: 'Naam onbekend' },
    { h: 'Familie van Dyk', n: 'Barend van Dyk', c: 'Ja', r: 'Ja' },
    { h: 'Familie van Dyk', n: 'Kind', t: 'Kind', c: 'Ja', r: 'Ja', x: 'Ouers vul naam in' },
    { h: 'Familie van Dyk', n: 'Baba', t: 'Baba', c: 'Ja', r: 'Ja' },
  ])
  styleHeader(ws)
  const help = wb.addWorksheet('Hoe om te gebruik')
  help.getColumn(1).width = 100
  ;[
    'Een ry per persoon. Persone met dieselfde "Gesin / Paartjie" kry saam een uitnodigingskode.',
    'Kerk en Onthaal: is hierdie gesin na die kerkseremonie en/of die aandonthaal by die plot genooi? Leeg beteken Ja.',
    'Kode: laat leeg, dan maak die stelsel self ’n unieke kode.',
    'Ken julle nie die metgesel se naam nie? Tik net "Metgesel" as naam. Die gas vul dan self die naam in wanneer hulle RSVP.',
    'Tipe: Kind of Baba. Babas kry nie ’n stoel nie (waentjie); kinders kry ’n plek by die kindertafel. Leeg beteken Volwassene. Ken julle nie die kind se naam nie? Tik net "Kind" of "Baba" as naam; die ouers vul dit in wanneer hulle RSVP.',
    'Vee die voorbeeldrye uit voordat julle invoer.',
  ].forEach((t) => help.addRow([t]))
  download(await wb.xlsx.writeBuffer(), 'Gastelys-templaat.xlsx')
}

const cellText = (v) => {
  if (v == null) return ''
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((r) => r.text).join('')
    if (v.text) return String(v.text)
    if (v.result != null) return String(v.result)
  }
  return String(v).trim()
}

const parseYes = (s) => {
  const t = s.trim().toLowerCase()
  if (!t) return true
  return !['nee', 'no', 'n', '0', 'false', 'x'].includes(t)
}

// Gee terug: [{ household, guests: [names], invited_church, invited_reception, code, notes }]
export async function parseGuestList(file, existingCodes) {
  const ExcelJS = await loadExcel()
  const wb = new ExcelJS.Workbook()
  const buf = await file.arrayBuffer()
  if (file.name.toLowerCase().endsWith('.csv')) {
    throw new Error('Stoor asseblief die lêer as .xlsx en probeer weer.')
  }
  await wb.xlsx.load(buf)
  const ws = wb.worksheets[0]
  const headers = {}
  ws.getRow(1).eachCell((cell, col) => {
    const h = cellText(cell.value).toLowerCase()
    if (/gesin|huishou|paartjie|groep|uitnodiging/.test(h)) headers.household ??= col
    else if (/kode|code/.test(h)) headers.code ??= col
    else if (/tipe|type|ouderdom/.test(h)) headers.kind ??= col
    else if (/naam|name|gas/.test(h)) headers.name ??= col
    else if (/kerk|seremonie|church/.test(h)) headers.church ??= col
    else if (/onthaal|plot|reception/.test(h)) headers.reception ??= col
    else if (/nota|note/.test(h)) headers.notes ??= col
  })
  if (!headers.name) throw new Error('Kon nie ’n kolom "Naam en van" vind nie. Gebruik asseblief die templaat.')

  const groups = new Map()
  const warnings = []
  ws.eachRow((row, r) => {
    if (r === 1) return
    const get = (k) => (headers[k] ? cellText(row.getCell(headers[k]).value) : '')
    const names = get('name').split(/[\n;]+/).map((s) => s.trim()).filter(Boolean)
    if (!names.length) return
    const household = get('household') || names.join(' & ')
    const key = household.toLowerCase()
    if (!groups.has(key)) {
      groups.set(key, {
        household,
        guests: [],
        invited_church: parseYes(get('church')),
        invited_reception: parseYes(get('reception')),
        code: normCode(get('code')),
        notes: get('notes'),
      })
    }
    const g = groups.get(key)
    g.guests.push(...names.map((name) => ({ name, kind: kindFromText(get('kind')) || kindFromName(name) })))
    if (!g.code && get('code')) g.code = normCode(get('code'))
    if (!g.notes && get('notes')) g.notes = get('notes')
  })

  const used = new Set(existingCodes)
  const list = [...groups.values()]
  for (const g of list) {
    if (g.code && used.has(g.code)) {
      warnings.push(`Kode ${g.code} (${g.household}) bestaan reeds; ’n nuwe kode is gemaak.`)
      g.code = ''
    }
    if (!g.code) g.code = newCode(used)
    used.add(g.code)
    if (!g.invited_church && !g.invited_reception) warnings.push(`${g.household} is na geeneen van die geleenthede genooi nie.`)
  }
  return { list, warnings }
}

export async function exportAll(invitations, seating, planner = []) {
  const ExcelJS = await loadExcel()
  const wb = new ExcelJS.Workbook()
  wb.creator = 'Tharina & Jeroen'

  const people = invitations.flatMap((i) => i.guests.map((g) => ({ i, g })))
  const sum = wb.addWorksheet('Opsomming')
  sum.columns = [{ header: 'Opsomming', key: 'a', width: 46 }, { header: 'Getal', key: 'b', width: 12 }]
  const count = (f) => people.filter(f).length
  sum.addRows([
    { a: 'Uitnodigings (gesinne / paartjies)', b: invitations.length },
    { a: 'Uitnodigings wat geantwoord het', b: invitations.filter((i) => i.responded_at).length },
    { a: 'Uitnodigings wat nog nie geantwoord het nie', b: invitations.filter((i) => !i.responded_at).length },
    { a: 'Genooide persone', b: people.length },
    { a: `${EVENTS.church}: Ja`, b: count(({ g }) => g.attending_church === true) },
    { a: `${EVENTS.church}: Nee`, b: count(({ i, g }) => i.invited_church && i.responded_at && g.attending_church === false) },
    { a: `${EVENTS.reception}: Ja`, b: count(({ g }) => g.attending_reception === true) },
    { a: `${EVENTS.reception}: Nee`, b: count(({ i, g }) => i.invited_reception && i.responded_at && g.attending_reception === false) },
    { a: 'Kinders wat kom: kerk', b: count(({ g }) => g.kind === 'kind' && g.attending_church === true) },
    { a: 'Kinders wat kom: onthaal', b: count(({ g }) => g.kind === 'kind' && g.attending_reception === true) },
    { a: 'Babas wat kom: kerk', b: count(({ g }) => g.kind === 'baba' && g.attending_church === true) },
    { a: 'Babas wat kom: onthaal', b: count(({ g }) => g.kind === 'baba' && g.attending_reception === true) },
  ])
  styleHeader(sum)

  const ws = wb.addWorksheet('Gaste')
  ws.columns = [
    { header: 'Gesin / Paartjie', key: 'household', width: 30 },
    { header: 'Naam en van', key: 'name', width: 28 },
    { header: 'Tipe', key: 'kind', width: 12 },
    { header: 'Kode', key: 'code', width: 10 },
    { header: 'Geantwoord', key: 'responded', width: 12 },
    { header: 'Genooi: kerk', key: 'ic', width: 13 },
    { header: 'Kom kerk', key: 'church', width: 11 },
    { header: 'Genooi: onthaal', key: 'ir', width: 15 },
    { header: 'Kom onthaal', key: 'reception', width: 13 },
    { header: 'Kontaknommer', key: 'phone', width: 16 },
    { header: 'Boodskap', key: 'message', width: 40 },
    { header: 'Datum geantwoord', key: 'when', width: 18 },
    { header: 'Persoonlike RSVP-skakel', key: 'link', width: 40 },
    { header: 'Notas', key: 'notes', width: 30 },
  ]
  for (const { i, g } of people) {
    ws.addRow({
      household: i.household,
      name: g.full_name,
      kind: KIND_LABEL[g.kind] || 'Volwassene',
      code: i.code,
      responded: i.responded_at ? 'Ja' : 'Nee',
      ic: yn(i.invited_church),
      church: i.invited_church ? yn(g.attending_church) : '',
      ir: yn(i.invited_reception),
      reception: i.invited_reception ? yn(g.attending_reception) : '',
      phone: i.contact_phone || '',
      message: i.message || '',
      when: i.responded_at ? fmtMoment(i.responded_at) : '',
      link: rsvpLink(i.code),
      notes: i.notes || '',
    })
  }
  styleHeader(ws)

  const pending = wb.addWorksheet('Nog nie geantwoord')
  pending.columns = [
    { header: 'Gesin / Paartjie', key: 'h', width: 30 },
    { header: 'Persone', key: 'p', width: 50 },
    { header: 'Kode', key: 'c', width: 10 },
    { header: 'Persoonlike RSVP-skakel', key: 'l', width: 40 },
  ]
  invitations
    .filter((i) => !i.responded_at)
    .forEach((i) => pending.addRow({ h: i.household, p: i.guests.map((g) => g.full_name).join(', '), c: i.code, l: rsvpLink(i.code) }))
  styleHeader(pending)

  if (seating) {
    const ts = wb.addWorksheet('Tafelplassing')
    ts.columns = [
      { header: 'Tafel', key: 't', width: 20 },
      { header: 'Stoel', key: 's', width: 14 },
      { header: 'Naam en van', key: 'n', width: 32 },
      { header: 'Gesin / Paartjie', key: 'h', width: 30 },
      { header: 'Tipe', key: 'k', width: 12 },
      { header: 'Kom onthaal', key: 'r', width: 22 },
    ]
    const guests = buildPeople(invitations, seating.seats)
    const occ = occupancy(seating.seats, guests)
    const line = (t, s, p) => ts.addRow({ t, s, n: p.name, h: p.extra ? '' : p.household, k: KIND_LABEL[p.kind], r: { kom: 'Ja', wag: 'Nog nie geantwoord', nee: 'Nee' }[p.status] })
    const placed = new Set()
    for (const t of sortTables(seating.items)) {
      const o = occ.get(t.id)
      for (let k = 0; k < t.seats; k++) {
        const p = o?.chairs.get(k)
        if (!p) continue
        placed.add(p.id)
        line(t.name, k + 1, p)
      }
      for (const b of o?.babies || []) { placed.add(b.id); line(t.name, 'geen (baba)', b) }
    }
    for (const p of guests) if (!placed.has(p.id)) line('Nog nie geplaas nie', '', p)
    styleHeader(ts)
  }

  const sheet = (name, list, cols) => {
    const rows = planner.filter((r) => r.list === list && r.section !== 'opset' && (r.title || Object.keys(r.data).length))
    if (!rows.length) return
    const w = wb.addWorksheet(name)
    w.columns = cols.map(([header, , width]) => ({ header, width }))
    rows.forEach((r) => w.addRow(cols.map(([, get]) => (typeof get === 'function' ? get(r) : r[get] ?? r.data[get]) ?? '')))
    styleHeader(w)
  }
  const due = (r) => fmtDay(r.data.due)
  const word = (list, k) => list.find(([v]) => v === k)[1]
  const done = (r) => (r.done ? 'Ja' : 'Nee')
  sheet('Taaklys', 'taak', [['Wanneer', 'section', 24], ['Taak', 'title', 48], ['Wie', 'who', 20], ['Teen', due, 14], ['Tyd', 'time', 10], ['Prioriteit', (r) => word(PRIORITIES, priority(r)), 12], ['Nota', 'note', 40], ['Klaar', done, 10]])
  sheet('Verskaffers', 'verskaffer', [['Soort', 'section', 26], ['Naam', 'title', 28], ['Kontakpersoon', 'contact', 22], ['Telefoon', 'phone', 16], ['E-pos', 'email', 28], ['Aankomstyd', 'arrive', 14], ['Diensomvang', 'scope', 40],
    ['Nog te betaal (R)', (r) => (r.done ? 0 : num(r.data.owed) ?? r.data.owed), 18], ['Teen', due, 14], ['Ten volle betaal', done, 16], ['Notas', 'note', 40]])
  sheet('Dekor', 'dekor', [['Groep', 'section', 22], ['Item', 'title', 40], ['Hoeveel', 'qty', 12], ['Wie bring', 'who', 20], ['Status', (r) => word(DECOR_STATUS, decorStatus(r)), 12]])
  sheet('Spyskaart', 'spyskaart', [['Deel', 'section', 26], ['Gereg', 'title', 36], ['Neute', (r) => (r.data.nuts ? 'Ja' : ''), 10], ['Vis', (r) => (r.data.fish ? 'Ja' : ''), 10], ['Hoeveel of notas', 'note', 40]])
  sheet('Draaiboek', 'draaiboek', [['Tyd', 'time', 16], ['Wat gebeur', 'title', 40], ['Ligging', 'place', 24], ['Verantwoordelik', 'who', 26], ['Kontaknommer', 'phone', 16], ['Notas', 'note', 40]])
  sheet('Bruid se paklys', 'paklys', [['Groep', 'section', 30], ['Item', 'title', 36], ['Wat', 'what', 30], ['Gepak', done, 10]])
  sheet('Bruidegom se paklys', 'paklys_bruidegom', [['Groep', 'section', 30], ['Item', 'title', 36], ['Gepak', done, 10]])
  sheet('Geskenke', 'geskenk', [['Van', 'from', 30], ['Geskenk', 'title', 40], ['Dankieboodskap gestuur', done, 24]])

  download(await wb.xlsx.writeBuffer(), `Troue-RSVP-${stamp()}.xlsx`)
}
