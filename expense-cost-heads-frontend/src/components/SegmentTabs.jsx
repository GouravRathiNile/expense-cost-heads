import { useLayoutEffect, useRef } from 'react'

const SIZES = {
  sm: { box: 'h-[34px] rounded-2xl p-[3px]', pill: 'top-[3px] bottom-[3px]', btn: 'px-3.5 text-[13px] gap-1.5', icon: 15 },
  lg: { box: 'h-11 rounded-[18px] p-1', pill: 'top-1 bottom-1', btn: 'flex-1 justify-center px-4 text-sm gap-2', icon: 16 },
}

/**
 * Segmented tabs (one option active), same look in every module:
 *  track = light grey (mutedFill), soft border, big radius; selected = round pill, a little darker than the track (tabActive) + border (tabActiveBorder)
 *  that slides smoothly to the picked tab; text grey → navy (accentFg) when selected.
 * items: [{ key, label, icon? }]. size: 'sm' (toolbar, 34px) | 'lg' (full-width page toggle, 44px).
 * iconOnlyOnMobile hides the labels below the sm breakpoint.
 */
export default function SegmentTabs({ items = [], value, onChange, size = 'sm', iconOnlyOnMobile = false, label, className = '' }) {
  const s = SIZES[size] || SIZES.sm
  const track = useRef(null)
  const pill = useRef(null)

  // Move the pill under the active button (no state – style is written directly). Re-run on resize (labels hide on mobile).
  useLayoutEffect(() => {
    const place = () => {
      const btn = track.current?.querySelector('[aria-checked="true"]')
      const el = pill.current
      if (!el) return
      if (!btn) return void (el.style.opacity = '0')
      el.style.opacity = '1'
      el.style.width = `${btn.offsetWidth}px`
      el.style.transform = `translateX(${btn.offsetLeft}px)`
      if (!el.dataset.ready) requestAnimationFrame(() => (el.dataset.ready = '1')) // no slide on first paint
    }
    place()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null
    ro?.observe(track.current)
    return () => ro?.disconnect()
  }, [value, items.length, size])

  return (
    <div ref={track} role="radiogroup" aria-label={label} className={`relative inline-flex border border-border bg-mutedFill ${s.box} ${size === 'lg' ? 'w-full' : ''} ${className}`}>
      <span
        ref={pill}
        aria-hidden
        className={`pointer-events-none absolute left-0 ${s.pill} rounded-full border border-tabActiveBorder bg-tabActive opacity-0 data-[ready]:transition-[transform,width] data-[ready]:duration-300 data-[ready]:ease-[cubic-bezier(0.22,1,0.36,1)]`}
        style={{ width: 0 }}
      />
      {items.map(({ key, label: text, icon: Icon }) => {
        const active = value === key
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            title={text}
            onClick={() => onChange?.(key)}
            className={`relative z-[1] flex items-center whitespace-nowrap rounded-full font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-tabActiveBorder ${s.btn} ${
              active ? 'text-accentFg' : 'text-textSecondary hover:text-accentFg'
            }`}
          >
            {Icon && <Icon size={s.icon} className="shrink-0" />}
            <span className={iconOnlyOnMobile ? 'hidden sm:inline' : ''}>{text}</span>
          </button>
        )
      })}
    </div>
  )
}
