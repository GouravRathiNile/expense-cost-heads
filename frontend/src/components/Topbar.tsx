'use client'

import { useRouter } from 'next/navigation'
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from 'react'
import type { IconType } from 'react-icons'
import { LuHouse, LuMenu, LuMoon, LuRefreshCw, LuSearch, LuSearchX, LuSun, LuX } from 'react-icons/lu'
import { type AppModule, searchModules, toneStyle } from '../lib/modules'
import { useTheme } from '../lib/useTheme'
import BrandMark from './BrandMark'

interface IconBtnProps {
  icon: IconType
  title: string
  onClick: () => void
  iconClassName?: string
  className?: string
}

function IconBtn({ icon: Icon, title, onClick, iconClassName = '', className = '' }: IconBtnProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-borderStrong bg-surface text-subtle transition-colors hover:border-primary hover:text-primary ${className}`}
    >
      <Icon size={17} className={iconClassName} />
    </button>
  )
}

/** Closes a dropdown on an outside click or Esc. */
function useDismiss(open: boolean, setOpen: (open: boolean) => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, setOpen])
  return ref
}

/** Module search: type to filter modules, ↑ ↓ to move, Enter to open. Ctrl/⌘ + K focuses it. */
function ModuleSearch() {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const ref = useDismiss(open, setOpen)
  const results = searchModules(q)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const go = (m: AppModule) => {
    router.push(m.path)
    setQ('')
    setOpen(false)
    inputRef.current?.blur()
  }
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && results[index]) {
      e.preventDefault()
      go(results[index])
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  return (
    <div ref={ref} className="relative w-full">
      <div
        className={`flex h-10 items-center gap-2 rounded-xl border px-3 transition-colors ${
          open ? 'border-primary bg-surface' : 'border-border bg-mutedFill hover:border-borderStrong'
        }`}
      >
        <LuSearch size={16} className="shrink-0 text-muted" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setIndex(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search modules"
          aria-label="Search modules"
          role="combobox"
          aria-expanded={open}
          aria-controls="module-search-results"
          className="h-full min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted"
        />
        {q ? (
          <button type="button" aria-label="Clear search" onClick={() => {
              setQ('')
              inputRef.current?.focus()
            }} className="rounded-md p-0.5 text-muted hover:text-text">
            <LuX size={15} />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-border bg-surface px-1.5 py-0.5 text-2xs font-semibold text-muted lg:inline">Ctrl K</kbd>
        )}
      </div>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-full min-w-[300px] overflow-hidden rounded-2xl border border-border bg-surface shadow-elevated animate-pop">
          <p className="border-b border-divider px-4 py-2 text-2xs font-bold uppercase tracking-[0.08em] text-muted">
            {q.trim() ? `${results.length} ${results.length === 1 ? 'module' : 'modules'} found` : 'All modules'}
          </p>
          {results.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-6 text-sm text-muted">
              <LuSearchX size={22} />
              No module matches “{q.trim()}”
            </div>
          ) : (
            <ul id="module-search-results" role="listbox" className="max-h-80 overflow-y-auto p-1.5">
              {results.map((m, i) => {
                const Icon = m.icon
                return (
                  <li key={m.key}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={i === index}
                      onMouseEnter={() => setIndex(i)}
                      onClick={() => go(m)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left ${i === index ? 'bg-mutedFill' : ''}`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border" style={toneStyle(m.tone)}>
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-textStrong">{m.label}</span>
                        <span className="block truncate text-xs text-subtle">{m.description}</span>
                      </span>
                      {i === index && <span className="shrink-0 text-2xs font-semibold text-muted">Enter ↵</span>}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

interface Props {
  isMobile: boolean
  collapsed: boolean
  onOpenDrawer: () => void
  onRefresh: () => void
}

/** App header: brand on the left; Home, Refresh and theme toggle on the right. */
export default function Topbar({ isMobile, collapsed, onOpenDrawer, onRefresh }: Props) {
  const router = useRouter()
  const { isDark, toggle } = useTheme()
  const [spinning, setSpinning] = useState(false)

  const refresh = () => {
    onRefresh()
    setSpinning(true)
    setTimeout(() => setSpinning(false), 600)
  }

  return (
    <header className="z-30 flex h-[64px] shrink-0 items-center gap-3 border-b border-border bg-surface px-3 md:px-5">
      {/* On desktop the brand block is as wide as the sidebar, so the divider lines up with the sidebar's edge. */}
      <div
        className="flex min-w-0 shrink-0 items-center justify-between transition-[width] duration-200"
        style={isMobile ? undefined : { width: collapsed ? 56 : 244 }}
      >
        <button type="button" onClick={() => router.push('/')} className="flex min-w-0 items-center gap-3 rounded-2xl pr-2" aria-label="Baikalsphere home">
          <BrandMark size={38} />
          {!(collapsed && !isMobile) && <span className="hidden truncate text-lg font-bold tracking-tight text-textStrong sm:inline">Baikalsphere</span>}
        </button>
        {!isMobile && <span className="h-6 w-px shrink-0 bg-border" />}
      </div>
      <div className="hidden w-full max-w-sm md:block">
        <ModuleSearch />
      </div>
      <span className="flex-1" />

      <div className="flex shrink-0 items-center gap-2">
        <IconBtn icon={LuHouse} title="Back to Home" onClick={() => router.push('/')} />
        <IconBtn icon={LuRefreshCw} title="Refresh" onClick={refresh} iconClassName={spinning ? 'animate-spin' : ''} />
        <IconBtn icon={isDark ? LuSun : LuMoon} title={isDark ? 'Light mode' : 'Dark mode'} onClick={toggle} />
        {isMobile && <IconBtn icon={LuMenu} title="Open menu" onClick={onOpenDrawer} />}
      </div>
    </header>
  )
}
