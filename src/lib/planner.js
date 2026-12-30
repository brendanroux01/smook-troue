import { WEDDING } from '../content'

export const DAY = 86400000
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Africa/Johannesburg' })
export const daysLeft = () => Math.max(0, Math.round((Date.parse(WEDDING.dateISO.slice(0, 10)) - Date.parse(today())) / DAY))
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

export function drinkAmount(d, volw, kind, extra = 0) {
  if (d.min == null && d.max == null) return null
  const people = d.who === 'almal' ? volw + kind : volw
  const f = (x) => Math.ceil(Math.round(people * x * (1 + extra / 100) * 100) / 100)
  const a = f(d.min ?? d.max), b = f(d.max ?? d.min)
  return [Math.min(a, b), Math.max(a, b)]
}
