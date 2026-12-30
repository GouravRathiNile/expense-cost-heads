import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuDownload, LuMaximize, LuMinimize, LuZoomIn, LuZoomOut } from 'react-icons/lu'
import { downloadPdf } from '../utils/pdf'
import ScreenHeader from './ScreenHeader'
import { IconButton } from './Button'
import NoData from './NoData'
import Loader from './Loader'

export const DUMMY_PDF_URL = '/dummy.pdf'
const MIN_ZOOM = 1
const MAX_ZOOM = 3
const STEP = 0.25

/**
 * PDF viewer page. Props, or router state: navigate('/amc/pdf', { state: { title, url, fileName } })
 * The URL must allow being framed + fetched from this origin (same-origin or CORS).
 * loading: show a spinner (URL still being fetched). messages: { downloaded, downloadFailed } toast texts.
 * No Share on PDF pages (removed in every module) – only zoom + Download.
 * headerExtra: shown in the header before the zoom buttons (e.g. tabs). children: a toolbar row between the header and the PDF.
 * offset: px above the frame (default 170). Full screen button: the PDF fills the whole screen (Esc to leave).
 */
export default function PdfViewer(props) {
  const { state } = useLocation()
  const { title = 'Document', subtitle, url, fileName, loading = false, messages = {}, headerExtra, children, offset = 170 } = { ...(state || {}), ...props }
  const [zoom, setZoom] = useState(1)
  const [downloading, setDownloading] = useState(false)
  const frameBox = useRef(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === frameBox.current && !!frameBox.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen?.()
    else frameBox.current?.requestFullscreen?.().catch(() => toast.error('Full screen is not available here'))
  }

  const onDownload = async () => {
    setDownloading(true)
    try {
      await downloadPdf(url, fileName, title)
      toast.success(messages.downloaded || 'PDF downloaded successfully!')
    } catch {
      toast.error(messages.downloadFailed || 'PDF download failed!')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title={title} subtitle={subtitle ?? fileName}>
        <div className="flex flex-wrap items-center gap-2">
          {headerExtra}
          <IconButton icon={LuZoomOut} title="Zoom out" disabled={!url || zoom <= MIN_ZOOM} onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - STEP))} />
          <span className="hidden w-12 text-center text-sm font-semibold text-subtle sm:inline">{Math.round(zoom * 100)}%</span>
          <IconButton icon={LuZoomIn} title="Zoom in" disabled={!url || zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + STEP))} />
          <IconButton icon={LuMaximize} title="Full screen" disabled={!url} onClick={toggleFull} />
          <button
            type="button"
            onClick={onDownload}
            disabled={!url || downloading}
            title="Download"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-accentFg px-4 text-[13px] font-medium text-surface shadow-subtle hover:opacity-90 disabled:opacity-60"
          >
            {downloading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : <LuDownload size={16} />}
            <span className="hidden sm:inline">{downloading ? 'Downloading…' : 'Download'}</span>
          </button>
        </div>
      </ScreenHeader>

      {children}

      {loading ? (
        <Loader />
      ) : !url ? (
        <NoData text="No PDF to show" />
      ) : (
        <div ref={frameBox} className={`relative min-h-0 flex-1 overflow-auto bg-mutedFill ${full ? '' : 'rounded-2xl border border-borderSoft shadow-card'}`}>
          <iframe
            key={url}
            title={title}
            src={`${url}#toolbar=0&navpanes=0&view=FitH`} // FitH = page fits the width (browsers that support it)
            className="block w-full bg-surface"
            style={full ? { width: `${zoom * 100}%`, height: `calc(${zoom} * 100vh)` } : { width: `${zoom * 100}%`, height: `calc(${zoom} * (100vh - ${offset}px))`, minHeight: 420 }}
          />
          {full && (
            <button
              type="button"
              onClick={toggleFull}
              className="fixed right-4 top-4 z-10 inline-flex h-9 items-center gap-2 rounded-full bg-accentFg px-4 text-[13px] font-medium text-surface shadow-elevated hover:opacity-90"
            >
              <LuMinimize size={16} /> Exit full screen
            </button>
          )}
        </div>
      )}
    </div>
  )
}
