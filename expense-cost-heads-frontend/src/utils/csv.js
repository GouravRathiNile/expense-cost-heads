/**
 * Download rows as a CSV file (Excel opens it). No library.
 * head: ['Col 1', …]; lines: [[v1, …], …]. Values with a comma, quote or new line are quoted.
 */
export function downloadCsv(fileName, head, lines) {
  const cell = (v) => {
    const t = String(v ?? '')
    return /[",\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t
  }
  const text = [head, ...lines].map((l) => l.map(cell).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv;charset=utf-8' })) // BOM → Excel reads ₹ / accents
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
