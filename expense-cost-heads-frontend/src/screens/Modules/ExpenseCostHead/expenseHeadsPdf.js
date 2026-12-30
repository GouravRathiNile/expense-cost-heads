import dayjs from 'dayjs'
import { LIGHT } from '../../../theme/theme'
import { A4, SimplePdf } from '../../../utils/simplePdf'

// Modern, one-colour palette: the theme primary (solid for small accents, soft tint for fills) + greys.
const C = {
  ink: LIGHT.textStrong,
  text: LIGHT.text,
  muted: LIGHT.textMuted,
  hint: LIGHT.textPlaceholder,
  primary: LIGHT.primary,
  onPrimary: LIGHT.primaryFg,
  tint: LIGHT.infoSoft, // light blue fill
  white: LIGHT.surface,
  band: LIGHT.mutedFill,
  line: LIGHT.border,
}

const M = 40 // page margin
const RIGHT = A4.w - M
const W = RIGHT - M
const BOTTOM = A4.h - 54 // content must end above the footer
const HEAD_X = M + 12
const HEAD_W = 172 // "Expense head" column
const COUNT_W = 34 // count column (right)
const ITEMS_X = HEAD_X + HEAD_W + 16
const ITEMS_W = RIGHT - COUNT_W - ITEMS_X - 10
const LH = 14.5 // line height in a row
const PAD = 9 // row padding top / bottom
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`
const fmt = (v) => Number(v).toLocaleString('en-IN')

/**
 * Expense Cost Heads → PDF Blob made in the browser (no API). Modern look with one colour (theme primary):
 * page 1 – light-blue header card (brand, date, title, category) + three stat cards;
 * per category – primary number badge + name + counts, then a table (grey head row, thin lines, count pills).
 * Rows never split across pages; a continued category repeats its heading + table head. Footer on every page.
 * cats: [{ category, heads: [{ expenseHead, expenses: [string] }] }]  label: selected category or 'All categories'.
 */
export function buildHeadsPdf({ cats, label }) {
  const pdf = new SimplePdf()
  const heads = cats.reduce((n, c) => n + c.heads.length, 0)
  const items = cats.reduce((n, c) => n + c.heads.reduce((m, h) => m + (h.expenses || []).length, 0), 0)
  const today = dayjs()
  let y = M

  // ---- page 1: header card ----
  pdf.roundRect(M, y, W, 92, 12, { fill: C.tint })
  pdf.rect(M + 20, y + 22, 4, 48, { fill: C.primary }) // accent bar
  pdf.text(M + 36, y + 30, 'BAIKALSPHERE  ·  EXPENSE MASTER', { size: 7.5, bold: true, color: C.primary })
  pdf.text(M + 36, y + 56, 'Expense Cost Heads', { size: 24, bold: true, color: C.ink })
  pdf.text(M + 36, y + 73, label, { size: 10.5, color: C.muted })
  pdf.text(RIGHT - 20, y + 30, today.format('D MMM YYYY'), { size: 9, bold: true, color: C.primary, align: 'right' })
  y += 92 + 14

  // ---- stat cards ----
  const stats = [
    { label: 'Categories', value: cats.length },
    { label: 'Expense heads', value: heads },
    { label: 'Expense items', value: items },
  ]
  const gap = 12
  const sw = (W - gap * 2) / 3
  stats.forEach((s, i) => {
    const x = M + i * (sw + gap)
    pdf.roundRect(x, y, sw, 50, 10, { fill: C.white, stroke: C.line })
    pdf.text(x + 16, y + 21, s.label, { size: 8.5, color: C.muted })
    pdf.text(x + 16, y + 40, fmt(s.value), { size: 17, bold: true, color: C.ink })
  })
  y += 50 + 24

  // ---- building blocks ----
  const tableHead = () => {
    pdf.roundRect(M, y, W, 22, 6, { fill: C.band })
    pdf.text(HEAD_X, y + 14.5, 'EXPENSE HEAD', { size: 7.5, bold: true, color: C.muted })
    pdf.text(ITEMS_X, y + 14.5, 'EXPENSE ITEMS', { size: 7.5, bold: true, color: C.muted })
    pdf.text(RIGHT - 12, y + 14.5, 'ITEMS', { size: 7.5, bold: true, color: C.muted, align: 'right' })
    y += 22
  }
  const catHeading = (c, no, contd = false) => {
    const n = c.heads.reduce((m, h) => m + (h.expenses || []).length, 0)
    const num = String(no).padStart(2, '0')
    pdf.roundRect(M, y, 26, 20, 6, { fill: C.primary })
    pdf.text(M + 13 - pdf.width(num, 9, true) / 2, y + 13.5, num, { size: 9, bold: true, color: C.onPrimary })
    pdf.text(M + 36, y + 15, contd ? `${c.category} (continued)` : c.category, { size: 14, bold: true, color: C.ink })
    // counts pill on the right
    const meta = `${plural(c.heads.length, 'head', 'heads')}  ·  ${plural(n, 'item', 'items')}`
    const mw = pdf.width(meta, 8.5, true) + 20
    pdf.roundRect(RIGHT - mw, y + 1, mw, 18, 9, { fill: C.tint })
    pdf.text(RIGHT - 10, y + 13.5, meta, { size: 8.5, bold: true, color: C.primary, align: 'right' })
    y += 20 + 10
    tableHead()
  }
  const newPage = () => {
    pdf.addPage()
    y = M
    pdf.rect(M, y - 8, 3, 12, { fill: C.primary })
    pdf.text(M + 9, y + 2, 'Expense Cost Heads', { size: 9, bold: true, color: C.ink })
    pdf.text(RIGHT, y + 2, label, { size: 8.5, color: C.muted, align: 'right' })
    y += 20
  }
  const countPill = (count, yy) => {
    const t = String(count)
    const w = Math.max(22, pdf.width(t, 8.5, true) + 12)
    pdf.roundRect(RIGHT - 6 - w, yy, w, 16, 8, { fill: count ? C.tint : C.band })
    pdf.text(RIGHT - 6 - w / 2 - pdf.width(t, 8.5, true) / 2, yy + 11.3, t, { size: 8.5, bold: true, color: count ? C.primary : C.hint })
  }

  // ---- categories ----
  cats.forEach((c, ci) => {
    const rows = c.heads.map((h) => {
      const list = h.expenses || []
      const headLines = pdf.wrap(h.expenseHead, HEAD_W, 10, true)
      const itemLines = list.length ? pdf.wrap(list.join(',  '), ITEMS_W, 9.5) : ['No expense items']
      return { headLines, itemLines, count: list.length, h: PAD * 2 + Math.max(headLines.length, itemLines.length) * LH - 4 }
    })
    if (y + 62 + (rows[0]?.h || 30) > BOTTOM) newPage() // heading + table head + first row stay together
    catHeading(c, ci + 1)
    if (!rows.length) {
      pdf.text(HEAD_X, y + 18, 'No expense heads in this category', { size: 9.5, color: C.hint })
      y += 28
    }
    rows.forEach((r, ri) => {
      if (y + r.h > BOTTOM) {
        newPage()
        catHeading(c, ci + 1, true)
      }
      r.headLines.forEach((t, i) => pdf.text(HEAD_X, y + PAD + 8.5 + i * LH, t, { size: 10, bold: true, color: C.ink }))
      r.itemLines.forEach((t, i) => pdf.text(ITEMS_X, y + PAD + 8.5 + i * LH, t, { size: 9.5, color: r.count ? C.text : C.hint }))
      countPill(r.count, y + PAD - 2)
      y += r.h
      if (ri < rows.length - 1) pdf.line(HEAD_X, y, RIGHT - 6, y, { color: C.line, width: 0.5 })
    })
    y += 26
  })

  // ---- footer on every page (needs the page count, so drawn last) ----
  const stamp = `Generated ${today.format('D MMM YYYY, h:mm A')}`
  pdf.pages.forEach((_, i) => {
    pdf.usePage(i)
    const fy = A4.h - 30
    pdf.line(M, fy - 13, RIGHT, fy - 13, { color: C.line, width: 0.5 })
    pdf.text(M, fy, `Baikalsphere  ·  Expense Cost Heads  ·  ${label}  ·  ${stamp}`, { size: 7.5, color: C.hint })
    const pg = `${i + 1} / ${pdf.pages.length}`
    const pw = pdf.width(pg, 8, true) + 16
    pdf.roundRect(RIGHT - pw, fy - 10, pw, 15, 7.5, { fill: C.tint })
    pdf.text(RIGHT - 8, fy, pg, { size: 8, bold: true, color: C.primary, align: 'right' })
  })

  return pdf.toBlob()
}
