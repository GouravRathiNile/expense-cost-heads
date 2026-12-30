import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { LuChevronRight, LuHouse, LuPanelLeftClose, LuPanelLeftOpen, LuSearch, LuStar, LuUserRound, LuX } from 'react-icons/lu'
import { useAuth } from '../context/AuthContext'
import { MODULES, findActiveModule, findActivePage, pagesFor, resolveModulePath, searchModules } from '../screens/Modules/modulesList'

export const APP_VERSION = 'v1.0.0'

// Hover and active share one look: sidebarAccent fill + bright text.
const ITEM_IDLE = 'text-sidebarDim hover:bg-sidebarAccent hover:text-sidebarFg'
const ITEM_ACTIVE = 'bg-sidebarAccent font-semibold text-sidebarFg'

/** Favourite keys: "page:<path>" for a module page, "mod:<key>" for a single-page module. Saved per user in this browser. */
function useFavourites(userId) {
  const storeKey = `baikalsphere.sidebar.favourites.v2.${userId ?? 'guest'}`
  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(storeKey) || '[]')
      return Array.isArray(v) ? v : []
    } catch {
      return []
    }
  }
  const [state, setState] = useState(() => ({ storeKey, keys: read() }))
  const keys = state.storeKey === storeKey ? state.keys : read() // user changed → that user's list
  const toggle = (key) => {
    const next = keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key]
    localStorage.setItem(storeKey, JSON.stringify(next))
    setState({ storeKey, keys: next })
  }
  return { keys, isFav: (key) => keys.includes(key), toggle }
}

/** Star toggle: outline (muted) / filled (warning). */
function Star({ on, label, onToggle }) {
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

/**
 * Item row (page, single-page module, Home, Profile): icon, label, optional sub text, star.
 * The row is a div so the star can be its own button; Enter / Space on the row opens it.
 */
function ItemRow({ icon: Icon, label, sub, active, collapsed, onClick, fav, onFav, strong = false }) {
  return (
    <div
      role="link"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick())}
      title={collapsed ? label : undefined}
      aria-current={active ? 'page' : undefined}
      className={`flex min-h-[38px] w-full cursor-pointer items-center gap-3 rounded-lg px-2.5 text-left text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-sidebarDim ${
        active ? ITEM_ACTIVE : `${ITEM_IDLE} ${strong ? 'font-semibold' : ''}`
      } ${collapsed ? 'justify-center !px-0' : ''}`}
    >
      {Icon && <Icon size={collapsed ? 18 : 16} className="shrink-0" />}
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">
            {label}
            {sub && <span className="font-normal text-sidebarMuted"> · {sub}</span>}
          </span>
          {onFav && <Star on={fav} label={label} onToggle={onFav} />}
        </>
      )}
    </div>
  )
}

/** Module group header (module with pages): icon, bold label, chevron › / ⌄. */
function GroupRow({ icon: Icon, label, open, current, collapsed, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={collapsed ? label : undefined}
      aria-expanded={collapsed ? undefined : open}
      className={`flex min-h-[38px] w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm font-semibold transition-colors hover:bg-sidebarAccent hover:text-sidebarFg ${
        current ? 'text-sidebarFg' : 'text-sidebarDim'
      } ${collapsed ? `justify-center !px-0 ${current ? 'bg-sidebarAccent' : ''}` : ''}`}
    >
      <Icon size={collapsed ? 18 : 16} className="shrink-0" />
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 truncate">{label}</span>
          <LuChevronRight size={15} className={`shrink-0 text-sidebarMuted transition-transform duration-200 ${open ? 'rotate-90' : ''}`} />
        </>
      )}
    </button>
  )
}

/** Small uppercase label (search results) / divider when collapsed. */
function SectionLabel({ children, collapsed }) {
  if (collapsed) return <div className="mx-2 my-2 border-t border-sidebarBorder" />
  return <p className="px-2.5 pb-1 pt-3 text-2xs font-bold uppercase tracking-[0.12em] text-sidebarMuted">{children}</p>
}

/**
 * Dark navy navigation. variant: 'desktop' (collapsible) | 'drawer' (mobile).
 *  Favorites (star on any page / single-page module) on top, then modules: a module with pages is a group (› / ⌄, one open at a time),
 *  a single-page module is an item. Collapsed: icons only, click = the module.
 */
export default function Sidebar({ collapsed = false, onToggleCollapse, variant = 'desktop', onNavigate, onClose }) {
  const { userInfo } = useAuth()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()
  const activeModule = findActiveModule(pathname)
  const isCollapsed = variant === 'desktop' && collapsed
  const [q, setQ] = useState('')
  const term = isCollapsed ? '' : q.trim() // collapsed sidebar has no input, so show everything
  const modules = searchModules(term)
  const fav = useFavourites(userInfo?.UserID)

  const pagesOf = (m) => pagesFor(m, userInfo)
  const activePage = activeModule ? findActivePage({ ...activeModule, pages: pagesOf(activeModule) }, pathname, search) : null

  // Accordion: the open module is the user's last pick while they stay in the same module; going to another module opens that one.
  const [pick, setPick] = useState(null) // { key: string | null, at: current module key }
  const openKey = pick && pick.at === activeModule?.key ? pick.key : activeModule?.key
  const isOpen = (m) => !isCollapsed && pagesOf(m).length > 0 && (term ? true : openKey === m.key)
  const toggleOpen = (m) => setPick({ key: openKey === m.key ? null : m.key, at: activeModule?.key })

  // Favourites → rows (unknown / hidden pages drop out).
  const favRows = term
    ? []
    : fav.keys
        .map((k) => {
          if (k.startsWith('mod:')) {
            const m = MODULES.find((x) => x.key === k.slice(4))
            return m && { key: k, icon: m.icon, label: m.label, path: resolveModulePath(m, userInfo), active: activeModule?.key === m.key }
          }
          const path = k.slice(5)
          for (const m of MODULES) {
            const pg = pagesOf(m).find((p) => p.path === path)
            if (pg) return { key: k, icon: pg.icon || m.icon, label: pg.label, sub: m.label, path, active: activePage === pg }
          }
          return null
        })
        .filter(Boolean)

  const go = (path) => {
    navigate(path)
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
                if (e.key === 'Enter' && modules[0]) go(resolveModulePath(modules[0], userInfo))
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
        {!term && <ItemRow icon={LuHouse} label="Home" active={pathname === '/'} collapsed={isCollapsed} onClick={() => go('/')} strong />}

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
                <ItemRow key={r.key} icon={r.icon} label={r.label} sub={r.sub} active={r.active} collapsed={isCollapsed} fav onFav={() => fav.toggle(r.key)} onClick={() => go(r.path)} />
              ))}
            </div>
          </div>
        )}

        {term ? <SectionLabel>{`Results (${modules.length})`}</SectionLabel> : isCollapsed && <SectionLabel collapsed />}
        {!isCollapsed && modules.length === 0 && <p className="px-2.5 py-2 text-sm text-sidebarMuted">No module found</p>}

        {modules.map((m) => {
          const pages = pagesOf(m)
          const current = activeModule?.key === m.key
          // single-page module (or collapsed sidebar) → one item row
          if (pages.length === 0 || isCollapsed) {
            if (pages.length > 0) return <GroupRow key={m.key} icon={m.icon} label={m.label} current={current} collapsed onClick={() => go(resolveModulePath(m, userInfo))} />
            const k = `mod:${m.key}`
            return (
              <ItemRow
                key={m.key}
                icon={m.icon}
                label={m.label}
                active={current}
                collapsed={isCollapsed}
                strong
                fav={fav.isFav(k)}
                onFav={() => fav.toggle(k)}
                onClick={() => go(resolveModulePath(m, userInfo))}
              />
            )
          }
          const open = isOpen(m)
          return (
            <div key={m.key}>
              <GroupRow icon={m.icon} label={m.label} open={open} current={current} onClick={() => toggleOpen(m)} />
              <div className={`grid transition-[grid-template-rows] duration-200 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                <div className="space-y-0.5 overflow-hidden" aria-hidden={!open} inert={open ? undefined : ''}>
                  <div className="h-0.5" />
                  {pages.map((pg) => {
                    const k = `page:${pg.path}`
                    return (
                      <ItemRow
                        key={pg.path}
                        icon={pg.icon}
                        label={pg.label}
                        active={current && activePage === pg}
                        fav={fav.isFav(k)}
                        onFav={() => fav.toggle(k)}
                        onClick={() => go(pg.path)}
                      />
                    )
                  })}
                  <div className="h-1" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="shrink-0 space-y-1.5 border-t border-sidebarBorder p-3">
        <ItemRow icon={LuUserRound} label="My Profile" active={pathname === '/profile'} collapsed={isCollapsed} onClick={() => go('/profile')} strong />
        <p className={`px-2.5 text-xs text-sidebarFooter ${isCollapsed ? 'text-center' : ''}`}>{isCollapsed ? APP_VERSION : `${APP_VERSION} | © Baikalsphere`}</p>
      </div>
    </nav>
  )
}
