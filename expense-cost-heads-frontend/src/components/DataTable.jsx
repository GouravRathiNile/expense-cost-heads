import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import dayjs from 'dayjs'
import { LuArrowDown, LuArrowUp, LuChevronDown, LuChevronLeft, LuChevronRight, LuFilter, LuSearch, LuX } from 'react-icons/lu'
import { isEmpty } from '../theme/theme'

const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' }
/** sticky column (first column only): stays at the left while the table scrolls sideways; own fill so rows don't show through. */
const STICKY = 'sticky left-0 z-[1] shadow-[inset_-1px_0_0_var(--c-borderSoft)]'
/** maxHeight set → the table scrolls inside its box: header row stays on top, totals row at the bottom. */
const HEAD_FIXED = 'sticky top-0 z-[2] bg-background shadow-[inset_0_-1px_0_var(--c-borderSoft)]'
const CORNER_FIXED = 'sticky left-0 top-0 z-[3] bg-background shadow-[inset_-1px_0_0_var(--c-borderSoft),inset_0_-1px_0_var(--c-borderSoft)]'
const FOOT_FIXED = 'sticky bottom-0 z-[2] bg-background shadow-[inset_0_1px_0_var(--c-borderSoft)]'
const FOOT_CORNER = 'sticky bottom-0 left-0 z-[3] bg-background shadow-[inset_-1px_0_0_var(--c-borderSoft),inset_0_1px_0_var(--c-borderSoft)]'

/** Compare two sort values: empty values always last, numbers as numbers, text case-insensitive. */
const compare = (a, b) => {
  const ea = isEmpty(a)
  const eb = isEmpty(b)
  if (ea || eb) return ea === eb ? 0 : ea ? 1 : -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?Z?$/
/** Text a column filters on: col.filterValue(row) → raw row[key] → sortValue(row). ISO dates → "DD-MMM-YY". */
const filterText = (col, r) => {
  let v = col.filterValue ? col.filterValue(r) : r[col.key]
  if ((v === undefined || typeof v === 'object') && !col.filterValue && col.sortValue) v = col.sortValue(r)
  if (isEmpty(v) || typeof v === 'object') return ''
  const s = String(v).trim()
  return ISO_DATE.test(s) && dayjs(s).isValid() ? dayjs(s).format('DD-MMM-YY') : s
}
/** Filter icon on a column: not for action / blank-header columns, or when col.filter === false. */
const canFilter = (col) => col.filter !== false && !['action', 'actions'].includes(col.key) && !isEmpty(col.header)

const OPS = [
  { key: 'in', label: 'Is one of' },
  { key: 'notIn', label: 'Is not one of' },
]

/** Filter panel: operator, value search, clear, select all, checkbox list. */
function FilterPanel({ values, filter, onChange }) {
  const [q, setQ] = useState('')
  const chosen = filter?.values || []
  const op = filter?.op || 'in'
  const shown = q ? values.filter((v) => v.toLowerCase().includes(q.toLowerCase())) : values
  const allOn = shown.length > 0 && shown.every((v) => chosen.includes(v))
  const toggle = (v) => onChange({ op, values: chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v] }) // empty values = not applied
  const toggleAll = () => onChange({ op, values: allOn ? chosen.filter((v) => !shown.includes(v)) : [...new Set([...chosen, ...shown])] })
  return (
    <div className="space-y-2 p-2">
      <select
        value={op}
        onChange={(e) => onChange({ op: e.target.value, values: chosen })}
        className="h-8 w-full rounded-lg border border-border bg-mutedFill px-2 text-xs font-semibold text-text outline-none focus:border-primary"
      >
        {OPS.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
      </select>
      <div className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2 focus-within:border-primary">
        <LuSearch size={13} className="shrink-0 text-muted" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search values…" className="h-full min-w-0 flex-1 bg-transparent text-xs text-text outline-none placeholder:text-muted" />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="text-muted hover:text-text">
            <LuX size={12} />
          </button>
        )}
      </div>
      <button type="button" disabled={!chosen.length} onClick={() => onChange(null)} className="px-0.5 text-xs font-semibold text-primary hover:underline disabled:cursor-default disabled:text-muted disabled:no-underline">
        Clear filter
      </button>
      <div className="rounded-lg border border-borderSoft">
        {shown.length === 0 ? (
          <p className="px-2.5 py-3 text-xs text-muted">No values</p>
        ) : (
          <>
            <label className="flex cursor-pointer items-center gap-2 border-b border-borderSoft px-2.5 py-1.5 text-xs font-semibold text-textStrong hover:bg-mutedFill">
              <input type="checkbox" checked={allOn} onChange={toggleAll} className="h-3.5 w-3.5 accent-[var(--c-primary)]" />
              Select all
            </label>
            <ul className="max-h-52 overflow-y-auto py-0.5">
              {shown.map((v) => (
                <li key={v}>
                  <label className="flex cursor-pointer items-center gap-2 px-2.5 py-1.5 text-xs text-text hover:bg-mutedFill">
                    <input type="checkbox" checked={chosen.includes(v)} onChange={() => toggle(v)} className="h-3.5 w-3.5 shrink-0 accent-[var(--c-primary)]" />
                    <span className="min-w-0 truncate" title={v}>
                      {v}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

/** One menu row: icon, label, optional right part; active = soft highlight. */
function MenuItem({ icon: Icon, label, active, right, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${active ? 'bg-accent font-semibold text-textStrong' : 'text-text hover:bg-mutedFill'}`}
    >
      <Icon size={15} className="shrink-0" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {right}
    </button>
  )
}

/**
 * Column menu (header chevron): Sort A → Z / Z → A (+ Clear sort) and Filter (opens the filter panel inside).
 * Portal + fixed, so the table card never clips it; opens upward when there is no room.
 */
function ColumnMenu({ anchor, col, sort, onSort, values, filter, onFilter, onClose }) {
  const box = useRef(null)
  const [pos, setPos] = useState(null)
  const sortable = !!col.sortable
  const filterable = values.length > 0
  const [mode, setMode] = useState(sortable ? 'menu' : 'filter')
  const width = mode === 'filter' ? 260 : 220
  const dir = sort?.key === col.key ? sort.dir : null
  const count = filter?.values?.length || 0

  useLayoutEffect(() => {
    const place = () => {
      const r = anchor.current?.getBoundingClientRect()
      if (!r) return
      const left = Math.max(8, Math.min(r.left - 4, window.innerWidth - width - 8))
      const below = window.innerHeight - r.bottom
      const need = mode === 'filter' ? 340 : 160
      setPos(below < need && r.top > below ? { left, width, bottom: window.innerHeight - r.top + 6 } : { left, width, top: r.bottom + 6 })
    }
    place()
    const onScroll = (e) => !box.current?.contains(e.target) && place()
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', place)
    }
  }, [anchor, mode, width])

  useEffect(() => {
    const onDoc = (e) => !box.current?.contains(e.target) && !anchor.current?.contains(e.target) && onClose()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [anchor, onClose])

  const pickSort = (d) => {
    onSort(d)
    onClose()
  }

  if (!pos) return null
  return createPortal(
    <div ref={box} role="menu" aria-label={`${col.header} options`} style={pos} className="fixed z-[60] overflow-hidden rounded-xl border border-borderSoft bg-surface shadow-elevated">
      {mode === 'menu' ? (
        <div className="space-y-0.5 p-1.5">
          <MenuItem icon={LuArrowUp} label="Sort A → Z" active={dir === 'asc'} onClick={() => pickSort('asc')} />
          <MenuItem icon={LuArrowDown} label="Sort Z → A" active={dir === 'desc'} onClick={() => pickSort('desc')} />
          {dir && <MenuItem icon={LuX} label="Clear sort" onClick={() => pickSort(null)} />}
          {filterable && (
            <>
              <div className="my-1 border-t border-borderSoft" />
              <MenuItem
                icon={LuFilter}
                label="Filter"
                active={count > 0}
                onClick={() => setMode('filter')}
                right={
                  <span className="flex items-center gap-1.5">
                    {count > 0 && <span className="rounded-full bg-primary px-1.5 text-2xs font-bold leading-4 text-primaryFg tabular-nums">{count}</span>}
                    <LuChevronRight size={14} className="text-muted" />
                  </span>
                }
              />
            </>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center gap-1.5 border-b border-borderSoft px-2 py-1.5">
            {sortable && (
              <button type="button" aria-label="Back" onClick={() => setMode('menu')} className="rounded-md p-1 text-subtle hover:bg-mutedFill hover:text-text">
                <LuChevronLeft size={15} />
              </button>
            )}
            <p className="min-w-0 truncate px-1 text-xs font-semibold text-textStrong">Filter · {col.header}</p>
          </div>
          <FilterPanel values={values} filter={filter} onChange={onFilter} />
        </>
      )}
    </div>,
    document.body,
  )
}

function HeaderCell({ col, sort, onSort, first, values, filter, onFilter, fixed }) {
  const align = col.align || 'left'
  const style = col.width ? { width: col.width } : undefined
  const anchor = useRef(null)
  const [open, setOpen] = useState(false)
  const filterable = canFilter(col) && values.length > 0
  const hasMenu = !!col.sortable || filterable
  const filtered = !!filter?.values?.length
  const sorted = sort?.key === col.key
  const SortIcon = sorted ? (sort.dir === 'asc' ? LuArrowUp : LuArrowDown) : null
  const lit = sorted || filtered || open

  return (
    <th scope="col" className={`h-11 whitespace-nowrap px-3 ${first ? 'pl-4' : ''} ${ALIGN[align]} ${fixed ? (col.sticky ? CORNER_FIXED : HEAD_FIXED) : col.sticky ? `${STICKY} bg-background` : ''} ${col.headerClassName || ''}`} style={style} aria-sort={sorted ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
      {hasMenu ? (
        <button
          ref={anchor}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          className={`group/h inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors hover:text-textStrong ${lit ? 'text-textStrong' : 'text-subtle'}`}
        >
          {/* Centred column: an empty slot as wide as the chevron, so the label sits right over the centred values */}
          {align === 'center' && <span aria-hidden="true" className="w-4 shrink-0" />}
          {col.header}
          {SortIcon && <SortIcon size={12} className="text-primary" />}
          {filtered && <LuFilter size={11} className="text-primary" fill="currentColor" />}
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
              lit ? 'border-primary text-primary' : 'border-borderStrong text-muted group-hover/h:border-textStrong group-hover/h:text-textStrong'
            }`}
          >
            <LuChevronDown size={10} strokeWidth={2.5} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>
      ) : (
        <span className="text-[13px] font-semibold text-subtle">{col.header}</span>
      )}
      {open && (
        <ColumnMenu
          anchor={anchor}
          col={col}
          sort={sort}
          onSort={(dir) => onSort(col, dir)}
          values={filterable ? values : []}
          filter={filter}
          onFilter={onFilter}
          onClose={() => setOpen(false)}
        />
      )}
    </th>
  )
}

/**
 * Shared list table: header chevron menu per column – Sort A → Z / Z → A (sortable) and Filter ("Is one of" / "Is not one of" + value checkboxes),
 * row hover + click (mouse and Enter key), footer count.
 *
 * columns: [{
 *   key,                  unique id (also the default field: row[key])
 *   header,               column title
 *   render?(row),         cell content (default: row[key], "—" when empty)
 *   sortable?,            header menu offers Sort A → Z / Z → A
 *   sortValue?(row),      value used for sorting (default: row[key])
 *   defaultDir?,          'asc' | 'desc' when this column is first sorted (default 'asc')
 *   filter?,              false = no Filter in the menu (action / blank-header columns never have one)
 *   filterValue?(row),    text the filter lists (default: row[key], else sortValue; ISO dates → DD-MMM-YY)
 *   align?,               'left' | 'right' | 'center'
 *   render(row, shownIndex), className?, headerClassName?, width?, sticky? (first column: fixed while scrolling sideways)
 * }]
 * rows, rowKey (field name or fn), onRowClick(row), defaultSort { key, dir },
 * itemLabel ['feedback', 'feedbacks'] for the "Showing N …" footer (footer={false} hides it; footer(rows) gets the filtered rows),
 * summary(rows) → { [colKey]: node } = a bold totals row at the bottom of the table, under each column (rows = after filters),
 * maxHeight (e.g. 'calc(100vh - 260px)') → scrolls inside the box with the header (and totals row) fixed,
 * minWidth (px, table scrolls sideways below it), emptyText,
 * rowClassName?(row) extra classes for a row (e.g. selected highlight).
 */
export default function DataTable({
  columns = [],
  rows = [],
  rowKey = 'id',
  onRowClick,
  defaultSort = null,
  itemLabel = ['row', 'rows'],
  footer = true,
  summary,
  maxHeight,
  minWidth = 720,
  emptyText = 'No data found',
  rowClassName,
  className = '',
}) {
  const [sort, setSort] = useState(defaultSort)
  const [filters, setFilters] = useState({}) // { [colKey]: { op: 'in' | 'notIn', values: string[] } }

  // Distinct values per filterable column (from all rows, so options don't vanish while filtering).
  const valuesBy = useMemo(() => {
    const out = {}
    columns.forEach((c) => {
      if (!canFilter(c)) return
      const set = new Set()
      rows.forEach((r) => {
        const t = filterText(c, r)
        if (t) set.add(t)
      })
      out[c.key] = [...set].sort((a, b) => compare(a, b))
    })
    return out
  }, [rows, columns])

  const active = Object.entries(filters).filter(([k, f]) => f?.values?.length && valuesBy[k])
  const filtered = useMemo(() => {
    if (!active.length) return rows
    return rows.filter((r) =>
      active.every(([k, f]) => {
        const col = columns.find((c) => c.key === k)
        const has = f.values.includes(filterText(col, r))
        return f.op === 'notIn' ? !has : has
      }),
    )
  }, [rows, columns, active])

  const sorted = useMemo(() => {
    const col = sort && columns.find((c) => c.key === sort.key)
    if (!col) return filtered
    const get = col.sortValue || ((r) => r[col.key])
    const out = [...filtered].sort((a, b) => compare(get(a), get(b)))
    return sort.dir === 'desc' ? out.reverse() : out
  }, [filtered, columns, sort])

  const onSort = (col, dir) => setSort(dir ? { key: col.key, dir } : null) // header menu: A → Z / Z → A / clear

  const keyOf = (r, i) => (typeof rowKey === 'function' ? rowKey(r, i) : r[rowKey] ?? i)
  const clickable = !!onRowClick
  const [one, many] = itemLabel
  const label = (n) => (n === 1 ? one : many)

  return (
    <div className={`overflow-hidden rounded-2xl border border-borderSoft bg-surface shadow-card ${className}`}>
      <div className={maxHeight ? 'overflow-auto' : 'overflow-x-auto'} style={maxHeight ? { maxHeight } : undefined}>
        <table className="w-full border-collapse" style={{ minWidth }}>
          <thead className="border-b border-borderSoft bg-background">
            <tr>
              {columns.map((c, i) => (
                <HeaderCell
                  key={c.key}
                  col={c}
                  sort={sort}
                  onSort={onSort}
                  first={i === 0}
                  fixed={!!maxHeight}
                  values={valuesBy[c.key] || []}
                  filter={filters[c.key] || null}
                  onFilter={(f) => setFilters((all) => ({ ...all, [c.key]: f }))}
                />
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-borderSoft">
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-10 text-center text-sm text-muted">
                  {active.length ? 'No rows match the filters' : emptyText}
                </td>
              </tr>
            ) : (
              sorted.map((r, ri) => (
                <tr
                  key={keyOf(r, ri)}
                  onClick={clickable ? () => onRowClick(r) : undefined}
                  tabIndex={clickable ? 0 : undefined}
                  onKeyDown={clickable ? (e) => e.target === e.currentTarget && e.key === 'Enter' && onRowClick(r) : undefined}
                  className={`group transition-colors hover:bg-background ${clickable ? 'cursor-pointer focus-visible:bg-background focus-visible:outline-none' : ''} ${rowClassName?.(r) || ''}`}
                >
                  {columns.map((c, i) => {
                    const v = c.render ? c.render(r, ri) : r[c.key] // ri = row number as shown (after sort / filter)
                    return (
                      <td
                        key={c.key}
                        className={`whitespace-nowrap px-3 py-2.5 align-middle text-[13px] text-text ${i === 0 ? 'pl-4' : ''} ${ALIGN[c.align || 'left']} ${c.sticky ? `${STICKY} bg-surface transition-colors group-hover:bg-background group-focus-visible:bg-background` : ''} ${c.className || ''}`}
                      >
                        {c.render ? v : isEmpty(v) ? '—' : v}
                      </td>
                    )
                  })}
                </tr>
              ))
            )}
          </tbody>
          {summary && sorted.length > 0 && (
            <tfoot className="border-t-2 border-borderSoft bg-background">
              <tr>
                {(() => {
                  const sum = summary(sorted) || {}
                  return columns.map((c, i) => (
                    <td key={c.key} className={`whitespace-nowrap px-3 py-3 align-middle text-[13px] font-bold text-textStrong ${i === 0 ? 'pl-4' : ''} ${ALIGN[c.align || 'left']} ${maxHeight ? (c.sticky ? FOOT_CORNER : FOOT_FIXED) : c.sticky ? `${STICKY} bg-background` : ''}`}>
                      {sum[c.key] ?? ''}
                    </td>
                  ))
                })()}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {footer && (
        <div className="flex min-h-[44px] flex-wrap items-center gap-2 border-t border-borderSoft bg-background px-4 py-3 text-[13px] text-subtle">
          <div className="min-w-0 flex-1">
            {typeof footer === 'function' ? (
              footer(sorted)
            ) : active.length ? (
              <>
                Showing <span className="font-semibold text-text">{sorted.length}</span> of {rows.length} {label(rows.length)}
              </>
            ) : (
              <>
                Showing <span className="font-semibold text-text">{rows.length}</span> {label(rows.length)}
              </>
            )}
          </div>
          {active.length > 0 && (
            <button type="button" onClick={() => setFilters({})} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-primary hover:bg-primarySoft">
              <LuX size={13} /> Clear {active.length === 1 ? 'filter' : `${active.length} filters`}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
