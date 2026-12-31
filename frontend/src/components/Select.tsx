'use client'

import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { LuCheck, LuChevronsUpDown, LuSearch } from 'react-icons/lu'

interface Props {
  /** Read by screen readers; not shown. */
  label: string
  value: string
  onChange: (value: string) => void
  options: { label: string; value: string }[]
  /** Value the Clear button goes back to. */
  clearTo: string
  className?: string
}

/** Dropdown with search. Keys: ↓ / Enter / Space open; ↑ ↓ move; Enter picks; Esc closes. */
export default function Select({ label, value, onChange, options, clearTo, className = '' }: Props) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false) // opens upwards when there is no room below
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)

  const term = q.trim().toLowerCase()
  const shown = options.filter((o) => o.label.toLowerCase().includes(term))
  const selected = options.find((o) => o.value === value)

  const show = () => {
    const r = trigger.current!.getBoundingClientRect()
    const below = window.innerHeight - r.bottom
    setUp(below < 340 && r.top > below)
    setQ('')
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const close = () => {
    setOpen(false)
    trigger.current?.focus()
  }
  const pick = (v: string) => {
    close()
    if (v !== value) onChange(v)
  }

  useEffect(() => {
    if (!open) return
    const outside = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', outside)
    return () => document.removeEventListener('mousedown', outside)
  }, [open])
  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      if (shown.length) setActive((active + step + shown.length) % shown.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (shown[active]) pick(shown[active].value)
    } else if (e.key === 'Escape') {
      close()
    }
  }

  const small = 'h-[26px] shrink-0 rounded-[7px] border border-line bg-surface px-[9px] text-sm font-medium shadow-1 hover:bg-surface2 disabled:opacity-45'
  return (
    <div ref={root} className={`relative ${className}`} onBlur={(e) => e.relatedTarget && !root.current?.contains(e.relatedTarget) && setOpen(false)}>
      <button
        ref={trigger}
        type="button"
        aria-label={`${label}: ${selected?.label ?? ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault()
            show()
          }
        }}
        className="control flex items-center gap-2 text-left"
      >
        <span className="min-w-0 flex-1 truncate">{selected?.label}</span>
        <LuChevronsUpDown size={16} className="shrink-0 text-muted" />
      </button>

      {open && (
        <div className={`absolute inset-x-0 z-[60] overflow-hidden rounded-panel border border-line bg-surface shadow-3 animate-in ${up ? 'bottom-[calc(100%+8px)]' : 'top-[calc(100%+8px)]'}`}>
          <div className="flex items-center gap-2 border-b border-line py-2 pl-3 pr-2.5">
            <LuSearch size={17} className="shrink-0 text-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => {
                setQ(e.target.value)
                setActive(0)
              }}
              onKeyDown={onKeyDown}
              placeholder="Search…"
              aria-label={`Search ${label.toLowerCase()}`}
              role="combobox"
              aria-expanded
              aria-controls={`${id}-list`}
              aria-activedescendant={shown[active] ? `${id}-${active}` : undefined}
              className="h-[30px] min-w-0 flex-1 bg-transparent px-1 outline-none placeholder:text-faint"
            />
            <button type="button" onClick={close} title="Close" className={`${small} text-muted`}>
              Esc
            </button>
            <button type="button" onClick={() => pick(clearTo)} disabled={value === clearTo} className={`${small} text-ink2`}>
              Clear
            </button>
          </div>
          <ul ref={list} id={`${id}-list`} role="listbox" aria-label={label} className="max-h-[min(300px,45vh)] overflow-y-auto p-1.5">
            {shown.map((o, i) => (
              <li
                key={o.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={o.value === value}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o.value)}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 ${i === active ? 'bg-surface2' : ''}`}
              >
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.value === value && <LuCheck size={16} className="shrink-0 text-brandText" />}
              </li>
            ))}
            {!shown.length && <li className="p-2.5 text-sm text-muted">No matches for “{q.trim()}”.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
