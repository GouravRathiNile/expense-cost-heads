'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { LuArrowLeft, LuDownload, LuMaximize, LuMinimize, LuTriangleAlert, LuZoomIn, LuZoomOut } from 'react-icons/lu'
import Button, { IconButton } from './Button'
import { CardSpinner } from './Loading'
import NoData from './NoData'
import PageHeader from './PageHeader'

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
    <>
      <Link href={backTo} className="-ml-3 mb-2 inline-flex h-[30px] items-center gap-[7px] rounded-full px-3 text-sm font-semibold text-ink2 hover:bg-surface2">
        <LuArrowLeft size={14} /> Back to Expense Cost Heads
      </Link>
      <PageHeader title={title} subtitle={fileName}>
        <IconButton icon={LuZoomOut} title="Zoom out" disabled={!url || zoom <= MIN_ZOOM} onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - STEP))} />
        <span className="w-11 text-center text-sm font-semibold tabular-nums text-muted">{Math.round(zoom * 100)}%</span>
        <IconButton icon={LuZoomIn} title="Zoom in" disabled={!url || zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + STEP))} />
        <IconButton icon={LuMaximize} title="Full screen" disabled={!url} onClick={toggleFull} />
        <Button variant="primary" icon={LuDownload} disabled={!url} onClick={onDownload}>
          Download
        </Button>
      </PageHeader>

      {loading ? (
        <CardSpinner />
      ) : !url ? (
        <NoData error icon={LuTriangleAlert} text="No PDF to show" hint="The expense heads could not be loaded." />
      ) : (
        <div ref={frameBox} className={`relative overflow-auto bg-surface2 ${full ? '' : 'rounded-card border border-line shadow-1'}`}>
          <iframe
            key={url}
            title={title}
            src={`${url}#toolbar=0&navpanes=0&view=FitH`} // FitH = page fits the width (browsers that support it)
            className="block w-full bg-surface"
            style={full ? { width: `${zoom * 100}%`, height: `calc(${zoom} * 100vh)` } : { width: `${zoom * 100}%`, height: `calc(${zoom} * (100vh - 215px))`, minHeight: 420 }}
          />
          {full && (
            <Button variant="primary" icon={LuMinimize} onClick={toggleFull} className="fixed right-4 top-4 z-10">
              Exit full screen
            </Button>
          )}
        </div>
      )}
    </>
  )
}
