import { useEffect, useMemo, useRef, useState } from 'react'
import dayjs from 'dayjs'
import { LuArrowRight, LuCalendarRange, LuChevronDown, LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import useIsMobile from '../hooks/useIsMobile'
import { DEFAULT_RANGE_PRESETS, matchPreset } from '../utils/dateRanges'

const F = 'YYYY-MM-DD'
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
const show = (d) => (d ? dayjs(d).format('DD MMM YYYY') : '—')

/** 6×7 grid of YYYY-MM-DD for a month, Monday first; days of other months are null. */
function monthDays(month) {
  const first = month.startOf('month')
  const lead = (first.day() + 6) % 7 // Monday = 0
  const count = month.daysInMonth()
  return Array.from({ length: 42 }, (_, i) => {
    const n = i - lead + 1
    return n >= 1 && n <= count ? first.date(n).format(F) : null
  })
}

/** One month grid. Range = start..(end or hovered day while picking the end). Single date: start = end. minDate / maxDate disable days outside. */
export function Month({ month, start, end, hover, minDate, maxDate, onPick, onHover }) {
  const days = useMemo(() => monthDays(month), [month])
  const today = dayjs().format(F)
  const rangeEnd = end || (start && hover && hover >= start ? hover : null)

  return (
    <div className="w-full sm:w-[252px]">
      <div className="mb-1 grid grid-cols-7">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1 text-center text-2xs font-semibold uppercase text-muted">
            {w}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1" onMouseLeave={() => onHover(null)}>
        {days.map((d, i) => {
          if (!d) return <span key={i} className="h-9" />
          const disabled = (maxDate && d > maxDate) || (minDate && d < minDate)
          const isStart = d === start
          const isEnd = d === rangeEnd
          const inRange = start && rangeEnd && d > start && d < rangeEnd
          const edge = isStart || isEnd
          const col = i % 7
          // Soft band behind the range; rounded at week edges and range ends.
          const band =
            start && rangeEnd && start !== rangeEnd && (inRange || edge)
              ? `bg-primarySoft ${isStart || col === 0 ? 'rounded-l-full' : ''} ${isEnd || col === 6 ? 'rounded-r-full' : ''}`
              : ''
          return (
            <div key={d} className={`flex h-9 items-center justify-center ${band}`}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onPick(d)}
                onMouseEnter={() => onHover(d)}
                aria-pressed={edge}
                aria-label={dayjs(d).format('D MMMM YYYY')}
                className={`relative flex h-9 w-9 items-center justify-center rounded-full text-sm tabular-nums transition-colors ${
                  edge
                    ? 'bg-primary font-bold text-primaryFg shadow-subtle'
                    : disabled
                      ? 'cursor-not-allowed text-muted opacity-50'
                      : inRange
                        ? 'font-semibold text-primary hover:bg-surface'
                        : 'text-text hover:bg-mutedFill'
                }`}
              >
                {dayjs(d).date()}
                {d === today && !edge && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-info" />}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/**
 * From – To date filter: a button that opens a popover with quick ranges and a range calendar
 * (two months on desktop, one on mobile). First click = From, second click = To.
 * value: { startDate, endDate } (YYYY-MM-DD). onChange gets the new value only when Apply is pressed.
 * maxDate: latest selectable date (default today; null = no limit).
 * clearable: shows "Clear" in the footer → onChange({ startDate: '', endDate: '' }); empty value shows `placeholder`.
 * size: 'md' (40px) | 'sm' (36px, toolbars).
 */
export default function DateRangePicker({
  value,
  onChange,
  presets = DEFAULT_RANGE_PRESETS,
  maxDate = dayjs().format(F),
  align = 'left',
  clearable = false,
  placeholder = 'All dates',
  size = 'md',
  className = '',
}) {
  const isMobile = useIsMobile()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const [hover, setHover] = useState(null)
  const [view, setView] = useState(() => dayjs(value.endDate || undefined).startOf('month'))
  const ref = useRef(null)

  const months = isMobile ? 1 : 2
  // The right-hand month shows the end date; the left one is the month before it.
  const firstMonth = view.subtract(months - 1, 'month')
  const canNext = !maxDate || view.add(1, 'month').startOf('month').format(F) <= maxDate

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false)
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const showRange = (r) => {
    setDraft(r)
    setView(dayjs(r.endDate || r.startDate).startOf('month'))
  }
  const toggle = () => {
    if (!open) showRange(value)
    setOpen((o) => !o)
  }
  const pick = (d) => {
    if (!draft.startDate || draft.endDate) setDraft({ startDate: d, endDate: null })
    else if (d < draft.startDate) setDraft({ startDate: d, endDate: draft.startDate })
    else setDraft({ startDate: draft.startDate, endDate: d })
  }
  const apply = () => {
    onChange?.(draft)
    setOpen(false)
  }
  const clear = () => {
    onChange?.({ startDate: '', endDate: '' })
    setOpen(false)
  }
  const empty = !value.startDate && !value.endDate

  const active = matchPreset(presets, value.startDate, value.endDate)
  const draftPreset = draft.endDate ? matchPreset(presets, draft.startDate, draft.endDate) : null
  const complete = draft.startDate && draft.endDate
  const days = complete ? dayjs(draft.endDate).diff(dayjs(draft.startDate), 'day') + 1 : 0

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`flex ${size === 'sm' ? 'h-[34px]' : 'h-[38px]'} w-full items-center gap-2.5 rounded-xl border pl-3 pr-2.5 text-left transition-colors sm:w-auto ${
          open ? 'border-primary bg-surface' : 'border-border bg-background hover:border-borderStrong'
        }`}
      >
        <LuCalendarRange size={17} className="shrink-0 text-info" />
        <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate text-sm text-text">
          {empty ? (
            <span className="text-muted">{placeholder}</span>
          ) : (
            <>
              {show(value.startDate)}
              <LuArrowRight size={13} className="shrink-0 text-muted" />
              {show(value.endDate)}
            </>
          )}
        </span>
        {active && <span className="hidden rounded-md bg-surface px-1.5 py-0.5 text-2xs font-semibold text-subtle sm:inline">{active.label}</span>}
        <LuChevronDown size={16} className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Select date range"
          className={`absolute z-40 mt-2 w-[calc(100vw-24px)] max-w-max overflow-hidden rounded-2xl border border-border bg-surface shadow-elevated animate-pop sm:w-auto ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="flex flex-col sm:flex-row">
            {/* Quick ranges */}
            <ul className="no-scrollbar flex gap-1 overflow-x-auto border-b border-borderSoft p-2 sm:w-40 sm:flex-col sm:border-b-0 sm:border-r">
              {presets.map((p) => {
                const on = draftPreset?.key === p.key
                return (
                  <li key={p.key} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => showRange(p.range())}
                      className={`w-full whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        on ? 'bg-primarySoft font-semibold text-primary' : 'text-text hover:bg-mutedFill'
                      }`}
                    >
                      {p.label}
                    </button>
                  </li>
                )
              })}
            </ul>

            {/* Calendars */}
            <div className="p-4">
              <div className="relative mb-2 flex items-center">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => setView((v) => v.subtract(1, 'month'))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-subtle hover:bg-mutedFill hover:text-text"
                >
                  <LuChevronLeft size={18} />
                </button>
                <div className="flex flex-1 justify-around">
                  {Array.from({ length: months }, (_, i) => (
                    <p key={i} className="text-sm font-bold text-textStrong">
                      {firstMonth.add(i, 'month').format('MMMM YYYY')}
                    </p>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={!canNext}
                  onClick={() => setView((v) => v.add(1, 'month'))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-subtle hover:bg-mutedFill hover:text-text disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <LuChevronRight size={18} />
                </button>
              </div>
              <div className="flex gap-6">
                {Array.from({ length: months }, (_, i) => (
                  <Month
                    key={i}
                    month={firstMonth.add(i, 'month')}
                    start={draft.startDate}
                    end={draft.endDate}
                    hover={hover}
                    maxDate={maxDate}
                    onPick={pick}
                    onHover={setHover}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Footer: selection summary + actions */}
          <div className="flex flex-wrap items-center gap-3 border-t border-borderSoft bg-background px-4 py-3">
            <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">
              <span className="rounded-lg border border-border bg-surface px-2.5 py-1 font-semibold text-textStrong">{show(draft.startDate)}</span>
              <LuArrowRight size={14} className="shrink-0 text-muted" />
              <span className={`rounded-lg border bg-surface px-2.5 py-1 font-semibold ${draft.endDate ? 'border-border text-textStrong' : 'border-dashed border-borderStrong text-muted'}`}>
                {draft.endDate ? show(draft.endDate) : 'Select end date'}
              </span>
              {complete && (
                <span className="hidden text-xs text-subtle sm:inline">
                  · {days} {days === 1 ? 'day' : 'days'}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              {clearable && !empty && (
                <button type="button" onClick={clear} className="h-9 rounded-full px-4 text-[13px] font-medium text-error hover:bg-errorSoft">
                  Clear
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-full border border-borderStrong px-4 text-[13px] font-medium text-text hover:border-textPlaceholder hover:bg-mutedFill">
                Cancel
              </button>
              <button
                type="button"
                onClick={apply}
                disabled={!complete}
                className="h-9 rounded-full bg-accentFg px-5 text-[13px] font-medium text-surface transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
