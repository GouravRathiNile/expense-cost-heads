import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { LuEllipsisVertical } from 'react-icons/lu'

const MENU_W = 200
const ITEM_H = 40

/**
 * "⋮" button that opens a small options menu (row actions in tables / cards).
 * items: [{ label, icon?, onClick, danger?, hidden? }]
 * The menu is rendered in a portal with fixed position, so it is never cut off by a scrolling table.
 * Closes on option click, outside click, Esc, scroll and resize.
 */
export default function ActionMenu({ items = [], title = 'More options', className = '' }) {
  const [pos, setPos] = useState(null) // { top, left } when open
  const btn = useRef(null)
  const menu = useRef(null)
  const shown = items.filter((i) => !i.hidden)

  const place = () => {
    const r = btn.current.getBoundingClientRect()
    const h = shown.length * ITEM_H + 12
    const below = r.bottom + 6 + h <= window.innerHeight
    setPos({
      top: below ? r.bottom + 6 : Math.max(8, r.top - h - 6),
      left: Math.min(Math.max(8, r.right - MENU_W), window.innerWidth - MENU_W - 8),
    })
  }

  useLayoutEffect(() => {
    if (pos) menu.current?.querySelector('button')?.focus()
  }, [pos])

  useEffect(() => {
    if (!pos) return
    const close = () => setPos(null)
    const onDoc = (e) => !menu.current?.contains(e.target) && !btn.current?.contains(e.target) && close()
    const onKey = (e) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
    }
  }, [pos])

  return (
    <>
      <button
        ref={btn}
        type="button"
        title={title}
        aria-label={title}
        aria-haspopup="menu"
        aria-expanded={!!pos}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation()
          if (pos) setPos(null)
          else place()
        }}
        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
          pos ? 'bg-mutedFill text-textStrong' : 'text-subtle hover:bg-mutedFill hover:text-textStrong'
        } ${className}`}
      >
        <LuEllipsisVertical size={18} />
      </button>

      {pos &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            style={{ top: pos.top, left: pos.left, width: MENU_W }}
            className="fixed z-[60] rounded-xl border border-border bg-surface p-1.5 shadow-elevated animate-pop"
            onClick={(e) => e.stopPropagation()}
          >
            {shown.map(({ label, icon: Icon, onClick, danger }) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setPos(null)
                  onClick?.()
                }}
                className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium outline-none transition-colors focus-visible:bg-mutedFill ${
                  danger ? 'text-error hover:bg-errorSoft' : 'text-text hover:bg-mutedFill'
                }`}
              >
                {Icon && <Icon size={16} className={`shrink-0 ${danger ? '' : 'text-subtle'}`} />}
                {label}
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
