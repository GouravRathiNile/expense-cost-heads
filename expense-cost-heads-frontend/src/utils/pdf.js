import { downloadBlob, safeName } from './share'

const ensurePdfName = (fileName, title) => {
  const base = fileName || `${safeName(title || 'document')}.pdf`
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`
}

/** Fetch a PDF as a Blob. Throws on network / CORS / non-2xx. */
export async function fetchPdfBlob(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.blob()
}

/** Download the PDF to the user's device. Throws on failure (caller shows the toast). */
export async function downloadPdf(url, fileName, title) {
  const blob = await fetchPdfBlob(url)
  downloadBlob(blob, ensurePdfName(fileName, title))
}
