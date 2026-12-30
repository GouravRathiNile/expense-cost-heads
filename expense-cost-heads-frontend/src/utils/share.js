import toast from 'react-hot-toast'

// Remember: only show share buttons when userInfo.IsCanShare === 1.

const safeName = (title = 'baikalsphere') =>
  String(title).trim().replace(/[^a-z0-9-_]+/gi, '_').replace(/^_+|_+$/g, '') || 'baikalsphere'

const downloadBlob = (blob, fileName) => {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const isAbort = (err) => err?.name === 'AbortError'

/**
 * Screenshot an element and share it as PNG (navigator.share with files),
 * falling back to a PNG download. Elements with `data-html2canvas-ignore` are skipped.
 */
export async function shareScreenshot(elementRef, title = 'Baikalsphere') {
  const el = elementRef?.current ?? elementRef
  if (!el) return
  try {
    const { default: html2canvas } = await import('html2canvas') // loaded on demand
    const surface = getComputedStyle(document.documentElement).getPropertyValue('--c-surface').trim() // theme surface (light or dark)
    const canvas = await html2canvas(el, { backgroundColor: surface || null, scale: Math.min(window.devicePixelRatio || 1, 2), useCORS: true })
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'))
    if (!blob) throw new Error('Screenshot failed')
    const fileName = `${safeName(title)}.png`
    const file = new File([blob], fileName, { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title })
    } else {
      downloadBlob(blob, fileName)
      toast.success('Screenshot downloaded')
    }
  } catch (err) {
    if (!isAbort(err)) toast.error('Share failed!')
  }
}

/** Share plain text; falls back to clipboard copy + "Copied" toast. */
export async function shareText(message, title = 'Baikalsphere') {
  try {
    if (navigator.share) {
      await navigator.share({ title, text: message })
      return
    }
  } catch (err) {
    if (isAbort(err)) return
  }
  try {
    await navigator.clipboard.writeText(message)
    toast.success('Copied')
  } catch {
    toast.error('Copy failed!')
  }
}

export { downloadBlob, safeName }
