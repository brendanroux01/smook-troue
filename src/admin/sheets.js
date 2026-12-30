// Een beskrywing per lys in die Beplanner. Die groot Excel, die Excel per lys en die PDF gebruik almal dit.
// Kolom: { h: opskrif, get: veldnaam of funksie, w: breedte in Excel, check: merkblokkie, group: groepeer hiervolgens in die PDF }
import { num, rand, fmtDay, priority, PRIORITIES, statusLabel, ALLERGEN, allergen, GIFT_STATUS, giftStatus, drinkPlan, drinkFor, headcount, welcomeDrinks } from '../lib/planner'
import { TASK_SECTIONS, DECOR_SECTIONS, MENU_SECTIONS, PACK_SECTIONS, GROOM_SECTIONS, DIET_SECTION, menuFlags } from '../lib/plannerSeed'

const round = (n) => (n == null ? '' : Math.round(n * 10000) / 10000)
const word = (list, k) => list.find(([v]) => v === k)[1]
const due = (r) => fmtDay(r.data.due)
const files = (r) => (r.data.files || []).map((f) => f.name).join(', ')
const status = (w) => ({ h: 'Status', get: statusLabel, w })
const flag = (k) => (r) => (r.section !== DIET_SECTION && menuFlags(r).includes(k) ? word(ALLERGEN, allergen(r, k)) : '')
const packing = [{ h: 'Groep', get: 'section', w: 30, group: true }, { h: 'Item', get: 'title', w: 36 }, status(14), { h: 'Nota', get: 'note', w: 36 }]

export const SHEETS = {
  taak: { name: 'Taaklys', wide: true, cols: [
    { h: 'Wanneer', get: 'section', w: 24, group: true }, { h: 'Taak', get: 'title', w: 48 }, { h: 'Wie', get: 'who', w: 20 }, { h: 'Teen', get: due, w: 14 }, { h: 'Tyd', get: 'time', w: 10 },
    { h: 'Prioriteit', get: (r) => word(PRIORITIES, priority(r)), w: 12 }, { h: 'Nota', get: 'note', w: 40 }, status(16)] },
  verskaffer: { name: 'Verskaffers', wide: true, cols: [
    { h: 'Soort', get: 'section', w: 26 }, { h: 'Naam', get: 'title', w: 28 }, { h: 'Kontakpersoon', get: 'contact', w: 22 }, { h: 'Telefoon', get: 'phone', w: 16 }, { h: 'E-pos', get: 'email', w: 28 },
    { h: 'Aankomstyd', get: 'arrive', w: 14 }, { h: 'Diensomvang', get: 'scope', w: 40 },
    { h: 'Nog te betaal (R)', get: (r) => (r.done ? 0 : num(r.data.owed) ?? r.data.owed), pdf: (r) => (r.done ? '' : num(r.data.owed) == null ? r.data.owed : rand(num(r.data.owed))), w: 18 },
    { h: 'Teen', get: due, w: 14 }, { h: 'Ten volle betaal', get: 'done', w: 16, check: true }, { h: 'Notas', get: 'note', w: 40 }, { h: 'Aanhegsels', get: files, w: 30 }] },
  dekor: { name: 'Dekor', wide: true, cols: [
    { h: 'Groep', get: 'section', w: 22, group: true }, { h: 'Item', get: 'title', w: 40 }, { h: 'Hoeveel', get: 'qty', w: 12 }, { h: 'Wie bring', get: 'who', w: 20 }, status(16), { h: 'Nota', get: 'note', w: 50 }] },
  drank: { name: 'Drank', cols: [
    { h: 'Drankie', get: 'title', w: 30 }, { h: 'Minste p.p.', get: (r) => round(r.data.min), w: 12 }, { h: 'Meeste p.p.', get: (r) => round(r.data.max), w: 12 },
    { h: 'Koop minstens', get: (r, c) => drinkFor(r, c.plan)?.[0], w: 15 }, { h: 'Koop hoogstens', get: (r, c) => drinkFor(r, c.plan)?.[1], w: 15 }, { h: 'Eenheid', get: 'unit', w: 14 }, { h: 'Hoe gereken', get: (r) => ('glass' in r.data ? `${r.data.glasses} ${r.data.glasses === 1 ? 'glas' : 'glase'} van ${r.data.glass} ml elk, bottel van ${r.data.bottle} ml` : r.data.min == null && r.data.max == null ? '' : r.data.hint), w: 44 },
    { h: 'Gekoop', get: 'done', w: 10, check: true }, { h: 'Nota', get: 'note', w: 50 }],
    notes: (c) => [`Vir ${c.plan.volw} volwassenes en ${c.plan.kind} kinders, met ${c.plan.extra}% ekstra. Kinders tel nooit by alkohol nie, en babas tel nie.`] },
  spyskaart: { name: 'Spyskaart', wide: true, cols: [
    { h: 'Deel', get: 'section', w: 26, group: true }, { h: 'Gereg', get: 'title', w: 36 }, { h: 'Tipe', get: 'type', w: 14 }, { h: 'Hoeveel', get: 'qty', w: 20 }, { h: 'Wie', get: 'who', w: 20 }, { h: 'Neute', get: flag('nuts'), w: 15 }, { h: 'Vis', get: flag('fish'), w: 15 }, { h: 'Nota', get: 'note', w: 50 }],
    notes: (c) => [...(c.welcome.length ? [`Welkomdrankie: ${c.welcome.join(', ')}.`] : []), ...[['Vingerete by die kerk', 'church'], ['Onthaal', 'reception']].map(([l, e]) => {
      const n = headcount(c.invitations, e)
      return `${l}: ${n.kom.volw} volwassenes en ${n.kom.kind} kinders het bevestig, ${n.moontlik.volw + n.moontlik.kind} het nog nie geantwoord nie.`
    })] },
  draaiboek: { name: 'Draaiboek', wide: true, cols: [
    { h: 'Tyd', get: 'time', w: 16 }, { h: 'Wat gebeur', get: 'title', w: 40 }, { h: 'Ligging', get: 'place', w: 24 }, { h: 'Verantwoordelik', get: 'who', w: 26 }, { h: 'Kontaknommer', get: 'phone', w: 16 }, { h: 'Notas', get: 'note', w: 40 }] },
  paklys: { name: 'Bruid se paklys', cols: [...packing, { h: 'Wat', get: 'what', w: 30 }] },
  paklys_bruidegom: { name: 'Bruidegom se paklys', cols: packing },
  geskenk: { name: 'Geskenke', cols: [{ h: 'Van', get: (r, c) => c.names.get(r.data.invitation_id) || r.data.from, w: 30 }, { h: 'Geskenk', get: 'title', w: 40 }, { h: 'Ontvang?', get: (r) => word(GIFT_STATUS, giftStatus(r)), w: 26 }, { h: 'Dankieboodskap gestuur', get: 'done', w: 24, check: true }, { h: 'Nota', get: 'note', w: 40 }] },
  nota: { name: 'Notas', cols: [{ h: 'Onderwerp', get: 'section', w: 26 }, { h: 'Nota', get: 'text', w: 90 }, { h: 'Aanhegsels', get: files, w: 30 }] },
}

export const context = (planner, invitations) => ({ welcome: welcomeDrinks(planner), plan: drinkPlan(planner, invitations), invitations, names: new Map(invitations.map((i) => [i.id, i.household])) })

const ORDER = { taak: TASK_SECTIONS, dekor: DECOR_SECTIONS, spyskaart: [...MENU_SECTIONS, DIET_SECTION], paklys: PACK_SECTIONS, paklys_bruidegom: GROOM_SECTIONS }

// Leë rye (bv. 'n nota waar niks geskryf is nie) bly uit
export function sheetRows(list, planner) {
  const rows = planner.filter((r) => r.list === list && r.section !== 'opset' && (list === 'nota' ? r.data.text || r.data.files?.length : r.title || Object.keys(r.data).length || list === 'verskaffer'))
    .sort((a, b) => a.position - b.position)
  // Dieselfde groepe en volgorde as op die skerm; 'n item wat later bygevoeg is, hoort steeds by sy groep
  if (!ORDER[list]) return rows
  const order = [...new Set([...ORDER[list], ...rows.map((r) => r.section)])]
  return order.flatMap((s) => rows.filter((r) => r.section === s))
}
export const cell = (col, r, ctx, pdf) => {
  const get = (pdf && col.pdf) || col.get
  return (typeof get === 'function' ? get(r, ctx) : r[get] ?? r.data[get]) ?? ''
}
