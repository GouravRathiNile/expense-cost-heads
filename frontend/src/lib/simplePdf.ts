// Tiny PDF writer (no library): A4 pages with text (Helvetica / Helvetica-Bold), lines and filled boxes.
// Real text (selectable, small file). Positions are in points from the TOP-LEFT of the page (1 pt = 1/72 inch).
// Characters outside WinAnsi (Hindi, emoji …) become "?" – fine for names, emails and numbers.

export const A4 = { w: 595.28, h: 841.89 }

// Helvetica glyph widths (1/1000 em) for ASCII 32…126, from the standard AFM files.
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584] // prettier-ignore
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584] // prettier-ignore

// Unicode → WinAnsi byte for the few typographic characters we use.
const WIN: Record<string, number> = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97 }
const toWin = (s: string) =>
  [...s]
    .map((ch) => {
      if (WIN[ch]) return String.fromCharCode(WIN[ch])
      const c = ch.charCodeAt(0)
      return c >= 32 && c <= 255 && !(c >= 127 && c < 160) ? ch : '?'
    })
    .join('')

/** "#1C3B80" | "rgb(a)(…)" → "r g b" (0–1). Alpha is mixed onto white. */
const rgb = (color = '#000000') => {
  const c = String(color).trim()
  let r: number, g: number, b: number, a = 1
  const m = c.match(/^rgba?\(([^)]+)\)$/i)
  if (m) [r, g, b, a = 1] = m[1].split(',').map((x) => parseFloat(x)) as [number, number, number, number?]
  else {
    const h = c.replace('#', '')
    const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h
    ;[r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number]
  }
  const mix = (v: number) => ((v * a + 255 * (1 - a)) / 255).toFixed(3)
  return `${mix(r)} ${mix(g)} ${mix(b)}`
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
const n = (v: number) => Number(v.toFixed(2))

interface TextStyle {
  size?: number
  bold?: boolean
  color?: string
  align?: 'left' | 'right'
}

export class SimplePdf {
  pages: string[][] = []
  private ops: string[] = []

  constructor() {
    this.addPage()
  }

  addPage() {
    this.ops = []
    this.pages.push(this.ops)
    return this
  }

  /** Go back to page i (0-based), e.g. to draw footers after the layout is done. */
  usePage(i: number) {
    this.ops = this.pages[i]
    return this
  }

  /** Width of a string in points. */
  width(str: string, size = 10, bold = false) {
    const t = bold ? W_BOLD : W_REG
    return ([...toWin(str)].reduce((sum, ch) => sum + (t[ch.charCodeAt(0) - 32] ?? 556), 0) * size) / 1000
  }

  /** Cut the text to maxWidth, ending with "…". */
  fit(str: string, maxWidth: number, size = 10, bold = false) {
    const s = str
    if (this.width(s, size, bold) <= maxWidth) return s
    let lo = 0
    let hi = s.length
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      if (this.width(`${s.slice(0, mid)}…`, size, bold) <= maxWidth) lo = mid
      else hi = mid - 1
    }
    return `${s.slice(0, lo).trimEnd()}…`
  }

  /** Break text into lines that fit maxWidth (on spaces; a very long word is cut with fit()). */
  wrap(str: string, maxWidth: number, size = 10, bold = false) {
    const lines: string[] = []
    let line = ''
    str
      .split(/\s+/)
      .filter(Boolean)
      .forEach((word) => {
        const next = line ? `${line} ${word}` : word
        if (this.width(next, size, bold) <= maxWidth) line = next
        else {
          if (line) lines.push(line)
          line = this.width(word, size, bold) <= maxWidth ? word : this.fit(word, maxWidth, size, bold)
        }
      })
    if (line) lines.push(line)
    return lines.length ? lines : ['']
  }

  /** Text with its baseline at y. align: left | right (x = right edge). */
  text(x: number, y: number, str: string, { size = 10, bold = false, color = '#000000', align = 'left' }: TextStyle = {}) {
    const s = toWin(str)
    const left = align === 'right' ? x - this.width(s, size, bold) : x
    this.ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${rgb(color)} rg ${n(left)} ${n(A4.h - y)} Td (${esc(s)}) Tj ET`)
    return this
  }

  line(x1: number, y1: number, x2: number, y2: number, { color = '#000000', width = 1 } = {}) {
    this.ops.push(`${rgb(color)} RG ${width} w ${n(x1)} ${n(A4.h - y1)} m ${n(x2)} ${n(A4.h - y2)} l S`)
    return this
  }

  rect(x: number, y: number, w: number, h: number, { fill = '#000000' } = {}) {
    this.ops.push(`${rgb(fill)} rg ${n(x)} ${n(A4.h - y - h)} ${n(w)} ${n(h)} re f`)
    return this
  }

  /** Filled box with rounded corners (r = corner radius). Optional stroke = border colour. */
  roundRect(x: number, y: number, w: number, h: number, r = 6, { fill, stroke, width = 0.75 }: { fill?: string; stroke?: string; width?: number } = {}) {
    const k = 0.5523 * r // bezier handle for a quarter circle
    const X = (v: number) => n(v)
    const Y = (v: number) => n(A4.h - v)
    const p = [
      `${X(x + r)} ${Y(y)} m`,
      `${X(x + w - r)} ${Y(y)} l`,
      `${X(x + w - r + k)} ${Y(y)} ${X(x + w)} ${Y(y + r - k)} ${X(x + w)} ${Y(y + r)} c`,
      `${X(x + w)} ${Y(y + h - r)} l`,
      `${X(x + w)} ${Y(y + h - r + k)} ${X(x + w - r + k)} ${Y(y + h)} ${X(x + w - r)} ${Y(y + h)} c`,
      `${X(x + r)} ${Y(y + h)} l`,
      `${X(x + r - k)} ${Y(y + h)} ${X(x)} ${Y(y + h - r + k)} ${X(x)} ${Y(y + h - r)} c`,
      `${X(x)} ${Y(y + r)} l`,
      `${X(x)} ${Y(y + r - k)} ${X(x + r - k)} ${Y(y)} ${X(x + r)} ${Y(y)} c`,
      'h',
    ].join(' ')
    const paint = fill && stroke ? 'B' : fill ? 'f' : 'S'
    this.ops.push(`${fill ? `${rgb(fill)} rg ` : ''}${stroke ? `${rgb(stroke)} RG ${width} w ` : ''}${p} ${paint}`)
    return this
  }

  /** Finished file as a Blob (application/pdf). */
  toBlob() {
    const objs: string[] = [] // index + 1 = object number
    const add = (body: string) => objs.push(body) // returns new length = object number
    add('<< /Type /Catalog /Pages 2 0 R >>') // 1
    add('') // 2 – pages, filled below
    const font = (name: string) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`)
    const f1 = font('Helvetica')
    const f2 = font('Helvetica-Bold')
    const kids = this.pages.map((ops) => {
      const stream = ops.join('\n')
      const content = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`)
      return add(
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.w} ${A4.h}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`,
      )
    })
    objs[1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`

    let out = '%PDF-1.4\n'
    const offsets = objs.map((body, i) => {
      const at = out.length
      out += `${i + 1} 0 obj\n${body}\nendobj\n`
      return at
    })
    const xref = out.length
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`

    // Every character is one byte (WinAnsi), so string length = byte offset.
    const bytes = new Uint8Array(out.length)
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff
    return new Blob([bytes], { type: 'application/pdf' })
  }
}
