// PDF-aflaaie. jsPDF word eers gelaai wanneer iemand 'n PDF vra.
import { SHEETS, sheetRows, cell, context } from './sheets'
import { sortTables } from '../lib/seating'

const TEAL = [31, 77, 71]
const LINE = [226, 217, 198]
const M = 12

// Die ingeboude lettertipes ken net die gewone Wes-Europese karakters; emoji's en dies meer word uitgelaat
const clean = (v) => String(v).replace(/\u2192/g, '-').replace(/[\u00a0\u202f]/g, ' ').replace(/[^\n\x20-\x7e\u00a1-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20ac\u0152\u0153\u0160\u0161\u0178\u017d\u017e]/g, '').trim()

async function start(title, landscape) {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')])
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: landscape ? 'landscape' : 'portrait' })
  doc.setProperties({ title: `${title}: Tharina & Jeroen` })
  return { doc, autoTable, y: heading(doc, title) }
}
function heading(doc, title) {
  doc.setFont('times', 'bolditalic').setFontSize(22).setTextColor(...TEAL).text(title, M, 19)
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(107, 119, 116).text('Tharina & Jeroen, 6 Februarie 2027', doc.internal.pageSize.getWidth() - M, 19, { align: 'right' })
  return 25
}
function finish(doc, name) {
  const n = doc.getNumberOfPages()
  for (let i = 1; i <= n; i++) {
    doc.setPage(i).setFont('helvetica', 'normal').setFontSize(8).setTextColor(107, 119, 116)
    doc.text(`Bladsy ${i} van ${n}`, doc.internal.pageSize.getWidth() - M, doc.internal.pageSize.getHeight() - 6, { align: 'right' })
  }
  doc.save(`${name}.pdf`)
}

const style = {
  theme: 'plain',
  styles: { font: 'helvetica', fontSize: 9, cellPadding: { top: 1.3, bottom: 1.3, left: 1.5, right: 1.5 }, textColor: [44, 58, 55], lineColor: LINE, lineWidth: { bottom: 0.2 }, overflow: 'linebreak', valign: 'top' },
  headStyles: { fillColor: TEAL, textColor: 255, fontStyle: 'bold', lineWidth: 0 },
  margin: { left: M, right: M, top: M, bottom: M },
}

export async function plannerPdf(list, planner, invitations) {
  const { name, cols, wide, notes } = SHEETS[list]
  const ctx = context(planner, invitations)
  const rows = sheetRows(list, planner)
  const { doc, autoTable, y: top } = await start(name, wide)
  let y = top
  for (const t of notes?.(ctx) || []) {
    doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(44, 58, 55)
    const lines = doc.splitTextToSize(clean(t), doc.internal.pageSize.getWidth() - 2 * M)
    doc.text(lines, M, y + 1)
    y += lines.length * 4.6 + 1
  }
  const group = cols.find((c) => c.group)
  // Kolomme waarin niks ingevul is nie, neem net plek op
  const show = cols.filter((c) => !c.group && (c.check || rows.some((r) => cell(c, r, ctx, true) !== '')))
  const body = []
  let last = null
  for (const r of rows) {
    if (group && r.section !== last) {
      last = r.section
      body.push([{ content: clean(last), colSpan: show.length, styles: { font: 'times', fontStyle: 'bold', fontSize: 13, textColor: TEAL, cellPadding: { top: 4, bottom: 1, left: 1.5 } } }])
    }
    body.push(show.map((c) => {
      const v = cell(c, r, ctx, true)
      return c.check ? { content: '', check: v === true } : { content: clean(typeof v === 'number' ? String(v).replace('.', ',') : v) }
    }))
  }
  if (!rows.length) {
    doc.setFont('helvetica', 'normal').setFontSize(11).setTextColor(44, 58, 55).text('Hier is nog niks nie.', M, y + 6)
  } else {
    autoTable(doc, {
      ...style,
      startY: y + 1,
      head: [show.map((c) => c.h)],
      body,
      rowPageBreak: 'avoid',
      columnStyles: Object.fromEntries(show.map((c, i) => [i, c.check ? { cellWidth: 19, halign: 'center' } : c.get === 'title' ? { minCellWidth: 40 } : {}])),
      didDrawCell: ({ section, cell: d }) => {
        if (section !== 'body' || d.raw?.check === undefined) return
        const s = 3.4
        const x = d.x + (d.width - s) / 2
        const t = d.y + 1.4
        doc.setDrawColor(...TEAL).setLineWidth(0.3).rect(x, t, s, s)
        if (d.raw.check) doc.setLineWidth(0.6).line(x + 0.7, t + 1.8, x + 1.4, t + 2.6).line(x + 1.4, t + 2.6, x + 2.8, t + 0.8)
      },
    })
  }
  finish(doc, name)
}

// Die vloerplan se styl kom uit die stylblad; skryf dit in 'n kopie sodat dit as prent geteken kan word
async function planImage(svg, room) {
  const props = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'opacity']
  const copy = svg.cloneNode(true)
  const from = [svg, ...svg.querySelectorAll('*')]
  ;[copy, ...copy.querySelectorAll('*')].forEach((el, i) => {
    const cs = getComputedStyle(from[i])
    el.setAttribute('style', props.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(';'))
  })
  const w = 3000
  const h = Math.round((w * (room.h + 12)) / (room.w + 12))
  copy.setAttribute('width', w)
  copy.setAttribute('height', h)
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  copy.style.fontFamily = 'Lato, Helvetica, Arial, sans-serif'
  const img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
  await img.decode()
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')
  g.fillStyle = '#fff'
  g.fillRect(0, 0, w, h)
  g.drawImage(img, 0, 0, w, h)
  return { data: canvas.toDataURL('image/jpeg', 0.92), ratio: h / w }
}

// svg = die vloerplan op die skerm, of niks vir net die gastelyste
export async function seatingPdf(plan, occ, svg) {
  const title = svg ? 'Tafelplassing' : 'Gaste per tafel'
  const { doc, autoTable, y: top } = await start(title, true)
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  let y = top
  if (svg) {
    const { data, ratio } = await planImage(svg, plan.room)
    const w = Math.min(W - 2 * M, (H - top - M) / ratio)
    doc.addImage(data, 'JPEG', (W - w) / 2, top, w, w * ratio)
    doc.addPage()
    y = heading(doc, 'Gaste per tafel')
  }
  const PER = 4
  const GAP = 5
  const width = (W - 2 * M - GAP * (PER - 1)) / PER
  const tables = sortTables(plan.items)
  const cards = tables.map((t) => {
    const o = occ.get(t.id)
    const rows = Array.from({ length: t.seats }, (_, k) => {
      const p = o?.chairs.get(k)
      return [k + 1, p ? clean(`${p.name}${p.kind === 'kind' ? ' (kind)' : ''}${p.status === 'nee' ? ' (kom nie)' : ''}`) : '']
    })
    for (const b of o?.babies || []) rows.push(['–', clean(`${b.name} (baba, waentjie)`)])
    return { rows, head: clean(t.name), count: `${o?.chairs.size || 0} van ${t.seats} stoele` }
  })
  for (let i = 0; i < cards.length; i += PER) {
    const row = cards.slice(i, i + PER)
    const height = 9 + Math.max(...row.map((c) => c.rows.length)) * 5.6
    if (i && y + height > H - M) { doc.addPage(); y = M }
    let end = y
    row.forEach((c, k) => {
      const left = M + k * (width + GAP)
      autoTable(doc, {
        ...style,
        startY: y,
        tableWidth: width,
        margin: { left, top: M, bottom: M },
        styles: { ...style.styles, fontSize: 8.5, cellPadding: { top: 1, bottom: 1, left: 1.5, right: 1 } },
        head: [[{ content: c.head, colSpan: 2, styles: { fontSize: 10 } }], [{ content: c.count, colSpan: 2, styles: { fillColor: [227, 236, 232], textColor: TEAL, fontStyle: 'normal', fontSize: 8 } }]],
        body: c.rows,
        columnStyles: { 0: { cellWidth: 8, textColor: [107, 119, 116] } },
      })
      end = Math.max(end, doc.lastAutoTable.finalY)
    })
    y = end + 7
  }
  finish(doc, title)
}
