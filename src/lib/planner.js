import { WEDDING } from '../content'

export const DAY = 86400000
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Johannesburg' })
export const daysLeft = () => Math.max(0, Math.round((Date.parse(WEDDING.dateISO.slice(0, 10)) - Date.parse(today())) / DAY))
export const inDays = (n) => new Date(Date.parse(today()) + n * DAY).toISOString().slice(0, 10)

// 2027-01-05 <-> 05/01/2027
export const fmtDay = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '')
// DD/MM/JJJJ UU:MM in Suid-Afrikaanse tyd
export const fmtMoment = (iso) => {
  const [d, t] = new Date(iso).toLocaleString('sv-SE', { timeZone: 'Africa/Johannesburg' }).split(' ')
  return `${fmtDay(d)} ${t.slice(0, 5)}`
}
export function parseDay(text) {
  const m = /^(\d{1,2})[/.\-\s](\d{1,2})[/.\-\s](20\d{2}|\d{2})$/.exec(text.trim()) || /^(\d{2})(\d{2})(20\d{2})$/.exec(text.trim())
  if (!m) return null
  const iso = `${m[3].length === 2 ? `20${m[3]}` : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`
  const d = new Date(`${iso}T00:00:00Z`)
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso ? null : iso
}

export const PRIORITIES = [['hoog', 'Hoog'], ['gewoon', 'Gewoon'], ['laag', 'Laag']]
export const priority = (r) => r.data.prio || 'gewoon'

// Dekor: 'gereed' en 'opgestel' tel as klaar
export const DECOR_STATUS = [['benodig', 'Benodig'], ['bestel', 'Bestel'], ['ontvang', 'Ontvang'], ['gereed', 'Gereed'], ['opgestel', 'Opgestel']]
export const decorReady = (s) => s === 'gereed' || s === 'opgestel'
export function decorStatus(r) {
  const s = r.data.status || 'benodig'
  return decorReady(s) === r.done ? s : r.done ? 'gereed' : 'benodig'
}

export const isLate = (r) => !r.done && !!r.data.due && r.data.due < today()
export const rand = (n) => {
  const [a, b] = n.toFixed(2).split('.')
  return `R${a.replace(/\B(?=(\d{3})+$)/g, ' ')}${b === '00' ? '' : `,${b}`}`
}

// "1 500,50" -> 1500.5; leeg of onleesbaar -> null
export const num = (s) => {
  const t = String(s ?? '').replace(/[R\s]/gi, '').replace(',', '.')
  return t === '' || !Number.isFinite(Number(t)) || Number(t) < 0 ? null : Number(t)
}

const isTime = (t) => /^\d{1,2}:\d{2}$/.test(t || '')
const mins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }

// Waar 'n ry met 'n kloktyd hoort: voor die eerste ry wat later begin
export function positionForTime(rows, time) {
  if (!rows.length) return 10
  if (!isTime(time)) return rows[rows.length - 1].position + 10
  let i = rows.findIndex((r) => isTime(r.data.time) && mins(r.data.time) > mins(time))
  if (i < 0) {
    const last = rows.findLastIndex((r) => isTime(r.data.time))
    if (last < 0) return rows[rows.length - 1].position + 10
    i = last + 1
  }
  if (i >= rows.length) return rows[rows.length - 1].position + 10
  return i === 0 ? rows[0].position - 10 : (rows[i - 1].position + rows[i].position) / 2
}

// Wie by 'n geleentheid eet en drink. Babas tel nie. 'moontlik' = genooi en nog nie geantwoord nie
export function headcount(invitations, event) {
  const out = { kom: { volw: 0, kind: 0 }, moontlik: { volw: 0, kind: 0 } }
  for (const i of invitations) {
    if (!i[`invited_${event}`]) continue
    for (const g of i.guests) {
      if (g.kind === 'baba') continue
      const k = g.kind === 'kind' ? 'kind' : 'volw'
      if (g[`attending_${event}`] === true) out.kom[k]++
      else if (!i.responded_at) out.moontlik[k]++
    }
  }
  return out
}

// Kinders tel nooit by hierdie drankies nie. "Alkoholvrye vonkwyn" en gemmerbier is nie alkohol nie
export const isAlcohol = (t) =>
  /wyn|sjampanje|bier|cider|sider|brandewyn|whisk|\bgin\b|vodka|\brum\b|likeur|limoncell|mengeldrank|skemerkelk|cocktail|alkohol/i.test(
    t.replace(/gemmerbier|wortelbier|alkoholvry\S*(\s+\S+)?/gi, ''))

// Drankies wat per glas gereken word: glase per persoon, ml per glas en ml per bottel
export function perGlass(data, patch) {
  const d = { ...data, ...patch }
  const min = d.glasses != null && d.glass && d.bottle ? (d.glasses * d.glass) / d.bottle : null
  return { ...patch, min, max: min }
}
export const welcomeDrinks = (rows) => rows.filter((r) => r.list === 'drank' && /welkom/i.test(r.title)).map((r) => r.title.replace(/\s*\(?welkom\S*?\)?\s*$/i, '') || r.title)

export function drinkAmount(d, volw, kind, extra = 0) {
  if (d.min == null && d.max == null) return null
  const people = d.who === 'almal' ? volw + kind : volw
  const f = (x) => Math.ceil(Math.round(people * x * (1 + extra / 100) * 100) / 100)
  const a = f(d.min ?? d.max), b = f(d.max ?? d.min)
  return [Math.min(a, b), Math.max(a, b)]
}

// Vir hoeveel mense drank gekoop word, volgens die keuse bo-aan die dranklys
export function drinkPlan(rows, invitations) {
  const setup = rows.find((r) => r.list === 'drank' && r.section === 'opset')
  const o = { basis: 'moontlik', volw: '', kind: '', extra: '0', ...setup?.data }
  const h = headcount(invitations, 'reception')
  const people = (k) => (o.basis === 'self' ? Math.round(num(o[k]) ?? 0) : h.kom[k] + (o.basis === 'moontlik' ? h.moontlik[k] : 0))
  return { setup, o, volw: people('volw'), kind: people('kind'), extra: num(o.extra) ?? 0 }
}
export const drinkFor = (r, plan) => drinkAmount(isAlcohol(r.title) ? { ...r.data, who: 'volw' } : r.data, plan.volw, plan.kind, plan.extra)
