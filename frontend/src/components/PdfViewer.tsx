'use client'

import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { LuDownload, LuMaximize, LuMinimize, LuZoomIn, LuZoomOut } from 'react-icons/lu'
import ScreenHeader from './ScreenHeader'
import { IconButton } from './Button'
import NoData from './NoData'
import Loader from './Loader'

const MIN_ZOOM = 1
const MAX_ZOOM = 3
const STEP = 0.25

interface Props {
  title: string
  /** Object URL of a PDF made in the browser; null when there is none. */
  url: string | null
  fileName: string
  loading: boolean
  backTo: string
}

/** PDF viewer page: zoom, full screen (Esc to leave) and Download. */
export default function PdfViewer({ title, url, fileName, loading, backTo }: Props) {
  const [zoom, setZoom] = useState(1)
  const frameBox = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === frameBox.current && !!frameBox.current)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else frameBox.current?.requestFullscreen().catch(() => toast.error('Full screen is not available here'))
  }

  const onDownload = () => {
    if (!url) return
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()
  }

  return (
    <div className="flex h-full flex-col">
      <ScreenHeader title={title} subtitle={fileName} backTo={backTo}>
        <div className="flex flex-wrap items-center gap-2">
          <IconButton icon={LuZoomOut} title="Zoom out" disabled={!url || zoom <= MIN_ZOOM} onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - STEP))} />
          <span className="hidden w-12 text-center text-sm font-semibold text-subtle sm:inline">{Math.round(zoom * 100)}%</span>
          <IconButton icon={LuZoomIn} title="Zoom in" disabled={!url || zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + STEP))} />
          <IconButton icon={LuMaximize} title="Full screen" disabled={!url} onClick={toggleFull} />
          <button
            type="button"
            onClick={onDownload}
            disabled={!url}
            title="Download"
            className="inline-flex h-9 items-center gap-2 rounded-full bg-accentFg px-4 text-[13px] font-medium text-surface shadow-subtle hover:opacity-90 disabled:opacity-60"
          >
            <LuDownload size={16} />
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </ScreenHeader>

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
            style={full ? { width: `${zoom * 100}%`, height: `calc(${zoom} * 100vh)` } : { width: `${zoom * 100}%`, height: `calc(${zoom} * (100vh - 170px))`, minHeight: 420 }}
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
