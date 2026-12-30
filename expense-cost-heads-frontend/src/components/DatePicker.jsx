import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import dayjs from 'dayjs'
import { LuCalendarDays, LuChevronDown, LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import { Month } from './DateRangePicker'

const F = 'YYYY-MM-DD'

/**
 * Single date picker (same calendar look as DateRangePicker): a button that opens a one-month calendar.
 * Picking a day closes it and calls onChange('YYYY-MM-DD'). Footer: Yesterday / Today quick picks (when allowed).
 * The calendar opens in a portal (fixed position) like Select, so a card with overflow-hidden (Section, Modal) never cuts it;
 * it opens upward when there is no room below and follows on scroll.
 * minDate / maxDate: limits (maxDate default today; null = no limit). size: 'md' (40px) | 'sm' (36px, toolbars).
 */
export default function DatePicker({ value, onChange, minDate = null, maxDate = dayjs().format(F), size = 'md', align = 'left', placeholder = 'Select date', className = '' }) {
  const [open, setOpen] = useState(false)
  const [view, setView] = useState(() => dayjs(value || undefined).startOf('month'))
  const ref = useRef(null)
  const pop = useRef(null)
  const [pos, setPos] = useState(null) // { left, top | bottom }
  const today = dayjs().format(F)
  const yesterday = dayjs().subtract(1, 'day').format(F)
  const allowed = (d) => (!maxDate || d <= maxDate) && (!minDate || d >= minDate)
  const canPrev = !minDate || view.subtract(1, 'month').endOf('month').format(F) >= minDate
  const canNext = !maxDate || view.add(1, 'month').startOf('month').format(F) <= maxDate
  const tag = value === today ? 'Today' : value === yesterday ? 'Yesterday' : ''

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => !ref.current?.contains(e.target) && !pop.current?.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  // Place the calendar under the button (or above it when the space below is small); keep it on screen.
  useLayoutEffect(() => {
    if (!open) return
    const H = 380
    const W = 286
    const place = () => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const below = window.innerHeight - r.bottom - 8
      const up = below < H && r.top - 8 > below
      const left = Math.max(8, Math.min(align === 'right' ? r.right - W : r.left, window.innerWidth - W - 8))
      setPos(up ? { left, bottom: window.innerHeight - r.top + 6 } : { left, top: r.bottom + 6 })
    }
    place()
    window.addEventListener('scroll', place, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place, true)
      window.removeEventListener('resize', place)
    }
  }, [open, align])

  const toggle = () => {
    if (!open) setView(dayjs(value || undefined).startOf('month'))
    setOpen((o) => !o)
  }
  const pick = (d) => {
    if (!allowed(d)) return
    onChange?.(d)
    setOpen(false)
  }
  const nav = 'flex h-8 w-8 items-center justify-center rounded-lg text-subtle hover:bg-mutedFill hover:text-text disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'
  const quick = (label, d) =>
    allowed(d) && (
      <button
        type="button"
        onClick={() => pick(d)}
        className={`h-8 rounded-lg px-3 text-sm font-semibold transition-colors ${value === d ? 'bg-primarySoft text-primary' : 'text-text hover:bg-mutedFill'}`}
      >
        {label}
      </button>
    )

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`flex ${size === 'sm' ? 'h-[34px]' : 'h-[38px]'} w-full items-center gap-2.5 rounded-xl border pl-3 pr-2.5 text-left transition-colors ${
          open ? 'border-primary bg-surface' : 'border-border bg-background hover:border-borderStrong'
        }`}
      >
        <LuCalendarDays size={17} className="shrink-0 text-info" />
        <span className={`min-w-0 flex-1 truncate text-sm ${value ? 'text-text' : 'text-muted'}`}>{value ? dayjs(value).format('DD MMM YYYY') : placeholder}</span>
        {tag && <span className="rounded-md bg-surface px-1.5 py-0.5 text-2xs font-semibold text-subtle">{tag}</span>}
        <LuChevronDown size={16} className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open &&
        pos &&
        createPortal(
        <div
          ref={pop}
          role="dialog"
          aria-label="Select date"
          style={{ left: pos.left, top: pos.top, bottom: pos.bottom }}
          className="fixed z-[60] overflow-hidden rounded-2xl border border-border bg-surface shadow-elevated animate-pop"
        >
          <div className="p-4">
            <div className="mb-2 flex items-center">
              <button type="button" aria-label="Previous month" disabled={!canPrev} onClick={() => setView((v) => v.subtract(1, 'month'))} className={nav}>
                <LuChevronLeft size={18} />
              </button>
              <p className="flex-1 text-center text-sm font-bold text-textStrong">{view.format('MMMM YYYY')}</p>
              <button type="button" aria-label="Next month" disabled={!canNext} onClick={() => setView((v) => v.add(1, 'month'))} className={nav}>
                <LuChevronRight size={18} />
              </button>
            </div>
            <div className="w-[252px]">
              <Month month={view} start={value} end={value} hover={null} minDate={minDate} maxDate={maxDate} onPick={pick} onHover={() => {}} />
            </div>
          </div>
          <div className="flex items-center gap-1 border-t border-borderSoft bg-background px-3 py-2">
            {quick('Yesterday', yesterday)}
            {quick('Today', today)}
            <span className="flex-1" />
            <button type="button" onClick={() => setOpen(false)} className="h-8 rounded-full border border-borderStrong px-3.5 text-[13px] font-medium text-text hover:border-textPlaceholder hover:bg-mutedFill">
              Close
            </button>
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}
