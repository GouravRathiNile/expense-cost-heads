import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LuChevronLeft, LuChevronRight, LuRotateCcw, LuX, LuZoomIn, LuZoomOut } from 'react-icons/lu'
import Button, { IconButton } from './Button'
import { ZOOM, clampZoom } from '../utils/zoom'

/** Zoom group: − | 100% | + (and Reset when not 100%). */
export function ZoomControls({ zoom, setZoom }) {
  return (
    <div className="flex items-center gap-1.5">
      <IconButton icon={LuZoomOut} title="Zoom out (−)" disabled={zoom <= ZOOM.min} onClick={() => setZoom((z) => clampZoom(z - ZOOM.step))} />
      <span className="w-14 text-center text-sm font-bold text-textStrong tabular-nums">{Math.round(zoom * 100)}%</span>
      <IconButton icon={LuZoomIn} title="Zoom in (+)" disabled={zoom >= ZOOM.max} onClick={() => setZoom((z) => clampZoom(z + ZOOM.step))} />
      {zoom !== ZOOM.base && (
        <Button size="sm" variant="ghost" icon={LuRotateCcw} onClick={() => setZoom(ZOOM.base)} title="Reset (0)">
          Reset
        </Button>
      )}
    </div>
  )
}

/**
 * Full-screen image viewer: prev / next (← →), Esc closes, its own zoom (+ − 0, buttons, Ctrl + scroll).
 * images: [{ src, title? }], index: shown one, onIndex(fnOrIndex) like a setState, onClose().
 * Used by Standard Definitions and Credit Application documents.
 */
export default function ImageLightbox({ images, index, onIndex, onClose }) {
  const list = images
  const [zoom, setZoom] = useState(ZOOM.base)
  const area = useRef(null)
  const go = useCallback(
    (d) => {
      setZoom(ZOOM.base)
      onIndex((i) => (i + d + list.length) % list.length)
    },
    [list.length, onIndex],
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=') setZoom((z) => clampZoom(z + ZOOM.step))
      else if (e.key === '-') setZoom((z) => clampZoom(z - ZOOM.step))
      else if (e.key === '0') setZoom(ZOOM.base)
      else return
      e.preventDefault()
      e.stopPropagation()
    }
    window.addEventListener('keydown', onKey, true) // capture → the page's own keys don't fire too
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prev
    }
  }, [go, onClose])

  useEffect(() => {
    const el = area.current
    if (!el) return
    const onWheel = (e) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      setZoom((z) => clampZoom(z + (e.deltaY < 0 ? ZOOM.step : -ZOOM.step)))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Image viewer" className="fixed inset-0 z-[70] flex flex-col bg-mediaBackdrop">
      <div className="flex items-center gap-3 px-4 py-3">
        <span className="min-w-0 truncate rounded-lg bg-surface px-3 py-1.5 text-sm font-bold text-textStrong tabular-nums shadow-card">
          {index + 1} / {list.length}
          {list[index].title ? ` · ${list[index].title}` : ''}
        </span>
        <span className="flex-1" />
        <div className="rounded-xl bg-surface px-2 py-1 shadow-card">
          <ZoomControls zoom={zoom} setZoom={setZoom} />
        </div>
        <IconButton icon={LuX} title="Close (Esc)" onClick={onClose} />
      </div>
      <div ref={area} className="relative flex-1 overflow-auto" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="flex min-h-full min-w-full items-center justify-center p-6" onClick={(e) => e.target === e.currentTarget && onClose()}>
          <img
            src={list[index].src}
            alt={list[index].title || `Image ${index + 1}`}
            style={{ width: `calc(min(92vw, 1400px) * ${zoom})`, maxWidth: 'none' }}
            className="h-auto rounded-xl bg-surface object-contain shadow-elevated"
            draggable={false}
          />
        </div>
      </div>
      {list.length > 1 && (
        <>
          <button type="button" aria-label="Previous (←)" onClick={() => go(-1)} className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-text shadow-elevated hover:bg-mutedFill">
            <LuChevronLeft size={22} />
          </button>
          <button type="button" aria-label="Next (→)" onClick={() => go(1)} className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-surface text-text shadow-elevated hover:bg-mutedFill">
            <LuChevronRight size={22} />
          </button>
        </>
      )}
    </div>,
    document.body,
  )
}

