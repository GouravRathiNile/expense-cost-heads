'use client'

import { usePathname, useRouter } from 'next/navigation'
import { type ReactNode, useState } from 'react'
import type { IconType } from 'react-icons'
import { LuHouse, LuPanelLeftClose, LuPanelLeftOpen, LuSearch, LuStar, LuX } from 'react-icons/lu'
import { MODULES, findActiveModule, searchModules } from '../lib/modules'
import { useStoredValue } from '../lib/useStoredValue'

const APP_VERSION = 'v1.0.0'

// Hover and active share one look: sidebarAccent fill + bright text.
const ITEM_IDLE = 'text-sidebarDim hover:bg-sidebarAccent hover:text-sidebarFg'
const ITEM_ACTIVE = 'bg-sidebarAccent font-semibold text-sidebarFg'

/** Favourite module keys, saved in this browser. */
function useFavourites() {
  const [saved, save] = useStoredValue('baikalsphere.sidebar.favourites')
  const keys = saved ? saved.split(',') : []
  return {
    keys,
    toggle: (key: string) => save((keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]).join(',')),
  }
}

/** Star toggle: outline (muted) / filled (warning). */
function Star({ on, label, onToggle }: { on: boolean; label: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onToggle()
      }}
      aria-pressed={on}
      aria-label={on ? `Remove ${label} from favourites` : `Add ${label} to favourites`}
      title={on ? 'Remove from favourites' : 'Add to favourites'}
      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors ${on ? 'text-warning' : 'text-sidebarMuted hover:text-sidebarFg'}`}
    >
      <LuStar size={15} fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}

interface ItemRowProps {
  icon: IconType
  label: string
  active: boolean
  collapsed: boolean
  onClick: () => void
  fav?: boolean
  onFav?: () => void
}

/**
 * Item row (Home or a module): icon, label, star.
 * The row is a div so the star can be its own button; Enter / Space on the row opens it.
 */
function ItemRow({ icon: Icon, label, active, collapsed, onClick, fav = false, onFav }: ItemRowProps) {
  return (
    <div
      role="link"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick())}
      title={collapsed ? label : undefined}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-[38px] w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebarDim ${
        active ? ITEM_ACTIVE : `${ITEM_IDLE} font-semibold`
      } ${collapsed ? 'justify-center !px-0' : ''}`}
    >
      <Icon size={collapsed ? 18 : 16} className="shrink-0" />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">
            {label}
          </span>
          {onFav && <Star on={fav} label={label} onToggle={onFav} />}
        </>
      )}
    </div>
  )
}

/** Small uppercase label (search results) / divider when collapsed. */
function SectionLabel({ children, collapsed }: { children?: ReactNode; collapsed?: boolean }) {
  if (collapsed) return <div className="mx-2 my-2 border-t border-sidebarBorder" />
  return <p className="px-2.5 pb-1 pt-3 text-2xs font-bold uppercase tracking-[0.12em] text-sidebarMuted">{children}</p>
}

interface Props {
  variant?: 'desktop' | 'drawer'
  collapsed?: boolean
  onToggleCollapse?: () => void
  onNavigate?: () => void
  onClose?: () => void
}

/** Dark navy navigation: favourites on top, then all modules. variant: 'desktop' (collapsible to icons) | 'drawer' (mobile). */
export default function Sidebar({ collapsed = false, onToggleCollapse, variant = 'desktop', onNavigate, onClose }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const activeModule = findActiveModule(pathname)
  const isCollapsed = variant === 'desktop' && collapsed
  const [q, setQ] = useState('')
  const term = isCollapsed ? '' : q.trim() // collapsed sidebar has no input, so show everything
  const modules = searchModules(term)
  const fav = useFavourites()
  const favRows = term ? [] : MODULES.filter((m) => fav.keys.includes(m.key))

  const go = (path: string) => {
    router.push(path)
    onNavigate?.()
  }

  return (
    <nav className="flex h-full flex-col bg-sidebarBg text-sidebarFg" aria-label="Main">
      <div className={`flex h-14 shrink-0 items-center border-b border-sidebarBorder px-3 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && (
          <div className="min-w-0 px-1">
            <p className="text-2xs font-bold uppercase tracking-[0.16em] text-sidebarMuted">Navigation</p>
            <p className="truncate text-sm font-semibold text-sidebarFg">Workspace Modules</p>
          </div>
        )}
        {variant === 'desktop' ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-sidebarDim hover:bg-sidebarAccent hover:text-sidebarFg"
          >
            {collapsed ? <LuPanelLeftOpen size={18} /> : <LuPanelLeftClose size={18} />}
          </button>
        ) : (
          <button type="button" aria-label="Close menu" onClick={onClose} className="rounded-lg p-1.5 text-sidebarDim hover:bg-sidebarAccent">
            <LuX size={20} />
          </button>
        )}
      </div>

      <div className="shrink-0 px-3 pt-3">
        {isCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Search modules"
            aria-label="Search modules"
            className="flex h-9 w-full items-center justify-center rounded-lg text-sidebarDim hover:bg-sidebarAccent hover:text-sidebarFg"
          >
            <LuSearch size={18} />
          </button>
        ) : (
          <div className="flex h-9 items-center gap-2 rounded-lg border border-sidebarBorder bg-sidebarAccent px-2.5 focus-within:border-sidebarDim">
            <LuSearch size={15} className="shrink-0 text-sidebarMuted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && modules[0]) go(modules[0].path)
                if (e.key === 'Escape') setQ('')
              }}
              placeholder="Search modules"
              aria-label="Search modules"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-sidebarFg outline-none placeholder:text-sidebarMuted"
            />
            {q && (
              <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="rounded p-0.5 text-sidebarMuted hover:text-sidebarFg">
                <LuX size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="no-scrollbar flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {!term && <ItemRow icon={LuHouse} label="Home" active={pathname === '/'} collapsed={isCollapsed} onClick={() => go('/')} />}

        {favRows.length > 0 && (
          <div className="pb-2">
            {isCollapsed ? (
              <SectionLabel collapsed />
            ) : (
              <p className="flex items-center gap-2 px-2.5 pb-1.5 pt-3 text-sm font-semibold text-sidebarFg">
                <LuStar size={15} className="text-warning" fill="currentColor" /> Favorites
              </p>
            )}
            <div className="space-y-0.5">
              {favRows.map((r) => (
                <ItemRow key={r.key} icon={r.icon} label={r.label} active={activeModule === r} collapsed={isCollapsed} fav onFav={() => fav.toggle(r.key)} onClick={() => go(r.path)} />
              ))}
            </div>
          </div>
        )}

        {term ? <SectionLabel>{`Results (${modules.length})`}</SectionLabel> : isCollapsed && <SectionLabel collapsed />}
        {!isCollapsed && modules.length === 0 && <p className="px-2.5 py-2 text-sm text-sidebarMuted">No module found</p>}

        {modules.map((m) => (
          <ItemRow
            key={m.key}
            icon={m.icon}
            label={m.label}
            active={activeModule === m}
            collapsed={isCollapsed}
            fav={fav.keys.includes(m.key)}
            onFav={() => fav.toggle(m.key)}
            onClick={() => go(m.path)}
          />
        ))}
      </div>

      <div className="shrink-0 border-t border-sidebarBorder p-3">
        <p className={`px-2.5 text-xs text-sidebarFooter ${isCollapsed ? 'text-center' : ''}`}>{isCollapsed ? APP_VERSION : `${APP_VERSION} | © Baikalsphere`}</p>
      </div>
    </nav>
  )
}
