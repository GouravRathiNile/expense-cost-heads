'use client'

import { type InputHTMLAttributes, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { IconType } from 'react-icons'
import { LuCheck, LuChevronDown, LuSearch } from 'react-icons/lu'

// Every form input: soft grey fill + light border; darker border on hover; white + navy border while typing.
const inputBase =
  'w-full rounded-xl border bg-background px-3 text-sm text-text outline-none transition-colors placeholder:text-muted hover:border-borderStrong focus:!border-primary focus:bg-surface focus:ring-2 focus:ring-[var(--c-primarySoft)] disabled:bg-mutedFill disabled:text-subtle'

interface TextBoxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string
  value: string
  onChange: (text: string) => void
  error?: string
}

/** Text field with a label; `required` shows a red * after it. */
export function TextBox({ label, required, error, value, onChange, ...rest }: TextBoxProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium text-textStrong">
        {label}
        {required && <span className="ml-0.5 text-red">*</span>}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        className={`${inputBase} h-[38px] ${error ? 'border-error' : 'border-border'}`}
        {...rest}
      />
      {error && <p className="text-xs font-medium text-red">{error}</p>}
    </div>
  )
}

interface SelectProps {
  /** Read by screen readers; not shown. */
  label: string
  value: string
  onChange: (value: string) => void
  options: { label: string; value: string }[]
  icon?: IconType
  className?: string
}

/**
 * Toolbar dropdown, with a search box when there are more than 8 options. The list opens in a portal (fixed position),
 * so a card with overflow-hidden never cuts it off; it opens upward when there is no room below and follows on scroll.
 */
export function Select({ label, value, onChange, options, icon: Icon, className = '' }: SelectProps) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const wrap = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)
  const withSearch = options.length > 8
  const filtered = q ? options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())) : options

  const menu = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number; maxH: number } | null>(null)

  // Place the list under the button (or above it when the space below is small).
  useLayoutEffect(() => {
    if (!open) return
    const place = () => {
      const r = wrap.current?.getBoundingClientRect()
      if (!r) return
      const below = window.innerHeight - r.bottom - 8
      const above = r.top - 8
      const up = below < 260 && above > below
      const maxH = Math.max(140, Math.min(320, (up ? above : below) - 4))
      setPos(
        up
          ? {
              left: r.left,
              width: r.width,
              bottom: window.innerHeight - r.top + 4,
              maxH,
            }
          : { left: r.left, width: r.width, top: r.bottom + 4, maxH },
      )
    }
    place()
    const onScroll = (e: Event) => !menu.current?.contains(e.target as Node) && place() // list's own scroll doesn't move it
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', place)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const onDoc = (e: MouseEvent) => !wrap.current?.contains(e.target as Node) && !menu.current?.contains(e.target as Node) && close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={wrap} className={`relative ${className}`}>
        <button
          type="button"
          aria-label={`${label}: ${selected?.label ?? ''}`}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => {
            setOpen((o) => !o)
            setQ('')
          }}
          className={`${inputBase} ${open ? '!bg-surface' : ''} h-[34px] flex items-center justify-between gap-2 text-left border-border ${open ? '!border-primary' : ''}`}
        >
          {Icon && <Icon size={16} className="shrink-0 text-muted" />}
          <span className="min-w-0 flex-1 truncate">{selected?.label}</span>
          <LuChevronDown size={16} className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
        </button>
        {open &&
          pos &&
          createPortal(
            <div
              ref={menu}
              style={{
                left: pos.left,
                width: pos.width,
                top: pos.top,
                bottom: pos.bottom,
              }}
              className="fixed z-[60] flex flex-col overflow-hidden rounded-xl border border-borderSoft bg-surface shadow-elevated"
            >
              {withSearch && (
                <div className="border-b border-borderSoft p-2">
                  <div className="flex h-8 items-center gap-2 rounded-lg border border-border bg-surface px-2.5 focus-within:border-primary">
                    <LuSearch size={14} className="shrink-0 text-muted" />
                    <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="h-full min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted" />
                  </div>
                </div>
              )}
              <ul className="overflow-y-auto p-1" style={{ maxHeight: pos.maxH - (withSearch ? 49 : 0) }} role="listbox">
                {filtered.length === 0 && <li className="px-3 py-2 text-sm text-muted">No options</li>}
                {filtered.map((o) => {
                  const active = o.value === value
                  return (
                    <li key={o.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          onChange(o.value)
                          setOpen(false)
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${active ? 'bg-accent font-medium text-textStrong' : 'text-text hover:bg-mutedFill'}`}
                      >
                        <span className="flex w-4 shrink-0 justify-center">{active && <LuCheck size={15} strokeWidth={2.5} />}</span>
                        <span className="min-w-0 flex-1 truncate">{o.label}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>,
            document.body,
          )}
    </div>
  )
}
