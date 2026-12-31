'use client'

import { useRouter } from 'next/navigation'
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from 'react'
import type { IconType } from 'react-icons'
import { LuFolderTree, LuListTree, LuSearch, LuTag } from 'react-icons/lu'
import { api, errorText } from '../lib/api'
import { MODULES } from '../lib/modules'
import type { ExpenseCategory } from '../types/api'

const MIN = 2
const PER_GROUP = 6

interface Hit {
  group: string
  icon: IconType
  title: string
  sub: string
  href: string
}

function findHits(categories: ExpenseCategory[], text: string): Hit[] {
  const has = (s: string) => s.toLowerCase().includes(text.toLowerCase())
  const href = (c: ExpenseCategory, q: string) => `/expense-cost-head?category=${c.id}&q=${encodeURIComponent(q)}`
  const heads = categories.flatMap((c) => c.heads.map((h) => ({ c, h })))
  return [
    ...MODULES.filter((m) => has(`${m.label} ${m.description}`)).map((m) => ({ group: 'Modules', icon: m.icon, title: m.label, sub: m.description, href: m.path })),
    ...categories.filter((c) => has(c.name)).slice(0, PER_GROUP).map((c) => ({ group: 'Categories', icon: LuFolderTree, title: c.name, sub: `${c.heads.length} heads`, href: href(c, c.name) })),
    ...heads.filter(({ h }) => has(h.name)).slice(0, PER_GROUP).map(({ c, h }) => ({ group: 'Expense heads', icon: LuListTree, title: h.name, sub: c.name, href: href(c, h.name) })),
    ...heads
      .flatMap(({ c, h }) => h.items.filter(has).map((item) => ({ group: 'Expense items', icon: LuTag, title: item, sub: `${c.name} · ${h.name}`, href: href(c, item) })))
      .slice(0, PER_GROUP),
  ]
}

/** Top-bar search over modules, categories, heads and items. "/" or Ctrl/⌘ + K focuses it. */
export default function GlobalSearch() {
  const router = useRouter()
  const root = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [data, setData] = useState<ExpenseCategory[] | null>(null)
  const [error, setError] = useState('')
  const term = q.trim()
  const hits = data && term.length >= MIN ? findHits(data, term) : []

  useEffect(() => {
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
      const ctrl = e.ctrlKey || e.metaKey
      if ((ctrl && e.key.toLowerCase() === 'k') || (e.key === '/' && !ctrl && !typing)) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  // Fresh data each time the box gets focus.
  const onFocus = () => {
    setOpen(true)
    api.listCategories().then(
      (list) => {
        setData(list)
        setError('')
      },
      (e) => setError(errorText(e)),
    )
  }
  const go = (hit: Hit) => {
    setOpen(false)
    setQ('')
    input.current?.blur()
    router.push(hit.href)
  }
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'Escape') {
      setOpen(false)
      input.current?.blur()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, Math.min(hits.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))))
    } else if (e.key === 'Enter' && hits[active]) {
      e.preventDefault()
      go(hits[active])
    }
  }

  const note = term.length < MIN ? `Type at least ${MIN} characters` : !data ? error || 'Searching…' : !hits.length && `No results for “${term}”`
  const showPanel = open && !!term
  return (
    <div ref={root} className="relative min-w-0 basis-[200px] md:basis-[380px]">
      <LuSearch size={16} className="pointer-events-none absolute left-[11px] top-[11px] text-faint" />
      <input
        ref={input}
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
        placeholder="Search heads, items…"
        aria-label="Search everything"
        role="combobox"
        aria-expanded={showPanel}
        aria-controls="global-search-list"
        aria-activedescendant={showPanel && hits[active] ? `global-search-${active}` : undefined}
        autoComplete="off"
        maxLength={100}
        className="control !px-[34px]"
      />
      {!q && <kbd aria-hidden className="pointer-events-none absolute right-[9px] top-[9px] hidden h-5 min-w-5 items-center justify-center rounded-[5px] border border-line bg-surface2 font-sans text-2xs font-semibold text-muted md:flex">/</kbd>}

      {showPanel && (
        <div id="global-search-list" role="listbox" aria-label="Search results" className="absolute right-0 top-[calc(100%+8px)] z-[60] max-h-[min(440px,70vh)] w-full min-w-[min(420px,calc(100vw-120px))] overflow-y-auto rounded-panel border border-line bg-surface p-1.5 shadow-3">
          {note && <p className="px-3 py-3.5 text-muted">{note}</p>}
          {hits.map((h, i) => (
            <div key={i}>
              {h.group !== hits[i - 1]?.group && <p className="px-2.5 pb-1 pt-2 text-2xs font-bold uppercase tracking-[0.06em] text-muted">{h.group}</p>}
              <button
                id={`global-search-${i}`}
                type="button"
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onClick={() => go(h)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left ${i === active ? 'bg-surface2' : ''}`}
              >
                <h.icon size={16} className="shrink-0 text-muted" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-ink2">{h.title}</span>
                  <span className="block truncate text-xs text-muted">{h.sub}</span>
                </span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
