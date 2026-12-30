import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuBell, LuBellOff, LuBuilding2, LuCheckCheck, LuCheck, LuChevronDown, LuHouse, LuLogOut, LuMenu, LuMoon, LuRefreshCw, LuSearch, LuSearchX, LuSun, LuUserRound, LuX } from 'react-icons/lu'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { refreshBadges } from '../hooks/useBadgeCounts'
import { resolveModulePath, searchModules, toneStyle } from '../screens/Modules/modulesList'
import BrandMark from '../components/BrandMark'
import { getNotifications, markAllRead, markRead } from '../services/Notifications/notifications'
import dayjs from 'dayjs'

/** "Just now", "12m ago", "3h ago", "2d ago", then the date. */
const timeAgo = (d) => {
  const m = dayjs().diff(dayjs(d), 'minute')
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  if (m < 60 * 24) return `${Math.floor(m / 60)}h ago`
  if (m < 60 * 24 * 7) return `${Math.floor(m / (60 * 24))}d ago`
  return dayjs(d).format('DD MMM YYYY')
}

function IconBtn({ icon: Icon, title, onClick, iconClassName = '', className = '' }) {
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

function useDismiss(open, setOpen) {
  const ref = useRef(null)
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
  }, [open, setOpen])
  return ref
}

/** Hotel switcher: changes userInfo.OrganizationID / Organization_name (every screen reloads for that hotel). */
function HotelSelect() {
  const { userInfo, organizationList, updateUser } = useAuth()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useDismiss(open, setOpen)
  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return organizationList.filter((o) => !term || o.Organization_name.toLowerCase().includes(term))
  }, [organizationList, q])

  const pick = (o) => {
    setOpen(false)
    setQ('')
    if (String(o.OrganizationID) === String(userInfo.OrganizationID)) return
    updateUser({ OrganizationID: String(o.OrganizationID) })
    toast.success(`Switched to ${o.Organization_name}`)
  }

  return (
    <div ref={ref} className="relative min-w-0 flex-1 sm:flex-none">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex h-11 w-full min-w-0 items-center gap-3 rounded-xl border pl-2 pr-3 text-left transition-colors sm:w-80 ${
          open ? 'border-primary bg-surface' : 'border-border bg-background hover:border-borderStrong'
        }`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-info shadow-subtle">
          <LuBuilding2 size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="hidden text-2xs font-semibold uppercase tracking-[0.08em] text-muted md:block">Hotel</span>
          <span className="block truncate text-base font-semibold leading-tight text-textStrong">{userInfo.Organization_name}</span>
        </span>
        <LuChevronDown size={16} className={`shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-full min-w-[288px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-border bg-surface shadow-elevated animate-pop">
            <div className="flex items-center gap-2 border-b border-divider px-3">
              <LuSearch size={16} className="text-muted" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hotel" className="h-11 w-full bg-transparent text-sm text-text outline-none placeholder:text-muted" />
            </div>
          <ul role="listbox" className="max-h-72 overflow-y-auto p-1.5">
            {list.length === 0 && <li className="px-3 py-2 text-sm text-muted">No hotel found</li>}
            {list.map((o) => {
              const active = String(o.OrganizationID) === String(userInfo.OrganizationID)
              return (
                <li key={o.OrganizationID}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => pick(o)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm hover:bg-mutedFill ${active ? 'font-semibold text-primary' : 'text-text'}`}
                  >
                    <LuBuilding2 size={15} className="shrink-0 text-subtle" />
                    <span className="flex-1 truncate">{o.Organization_name}</span>
                    {active && <LuCheck size={16} />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}

/** Bell with unread count; dropdown lists notifications, click opens the linked screen. */
function NotificationMenu({ reloadKey }) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const ref = useDismiss(open, setOpen)
  const unread = items.filter((n) => !n.read).length

  const load = () => getNotifications().then(setItems).catch(() => {})
  useEffect(() => {
    load()
  }, [reloadKey])

  const toggleOpen = () => {
    if (!open) load()
    setOpen((o) => !o)
  }
  const openItem = (n) => {
    setOpen(false)
    if (!n.read) {
      setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)))
      markRead(n.id)
    }
    if (n.path) navigate(n.path)
  }
  const readAll = () => {
    setItems((list) => list.map((x) => ({ ...x, read: true })))
    markAllRead()
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        title="Notifications"
        aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-expanded={open}
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-xl border bg-surface transition-colors hover:border-primary hover:text-primary ${
          open ? 'border-primary text-primary' : 'border-borderStrong text-subtle'
        }`}
      >
        <LuBell size={17} />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-surface bg-error px-1 text-2xs font-bold text-onAccent">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-border bg-surface shadow-elevated animate-pop">
          <div className="flex items-center justify-between border-b border-divider px-4 py-3">
            <p className="text-sm font-bold text-textStrong">
              Notifications {unread > 0 && <span className="ml-1 text-xs font-semibold text-error">{unread} new</span>}
            </p>
            {unread > 0 && (
              <button type="button" onClick={readAll} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                <LuCheckCheck size={14} /> Mark all read
              </button>
            )}
          </div>
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-sm text-muted">
              <LuBellOff size={22} />
              No notifications
            </div>
          ) : (
            <ul className="max-h-80 divide-y divide-borderSoft overflow-y-auto">
              {items.map((n) => (
                <li key={n.id}>
                  <button type="button" onClick={() => openItem(n)} className={`flex w-full gap-3 px-4 py-3 text-left hover:bg-mutedFill ${n.read ? '' : 'bg-infoSoft'}`}>
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-info'}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm text-textStrong ${n.read ? 'font-medium' : 'font-bold'}`}>{n.title}</span>
                      <span className="mt-0.5 block text-xs text-subtle">{n.message}</span>
                      <span className="mt-1 block text-2xs font-semibold text-muted">{timeAgo(n.createdAt)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

/** Module search: type to filter modules, ↑ ↓ to move, Enter to open. Ctrl/⌘ + K focuses it. */
function ModuleSearch() {
  const { userInfo } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const inputRef = useRef(null)
  const ref = useDismiss(open, setOpen)
  const results = useMemo(() => searchModules(q), [q])
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inputRef.current?.focus()
        setOpen(true)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const go = (m) => {
    navigate(resolveModulePath(m, userInfo))
    setQ('')
    setOpen(false)
    inputRef.current?.blur()
  }
  const onKeyDown = (e) => {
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
          <button type="button" aria-label="Clear search" onClick={() => (setQ(''), inputRef.current?.focus())} className="rounded-md p-0.5 text-muted hover:text-text">
            <LuX size={15} />
          </button>
        ) : (
          <kbd className="hidden shrink-0 rounded-md border border-border bg-surface px-1.5 py-0.5 text-2xs font-semibold text-muted lg:inline">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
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
                        {m.description && <span className="block truncate text-xs text-subtle">{m.description}</span>}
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

function UserMenu() {
  const { userInfo, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useDismiss(open, setOpen)
  const initials = userInfo.FullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()

  const item = 'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm hover:bg-mutedFill'

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-2.5 rounded-2xl py-1 pl-1 pr-2 hover:bg-mutedFill">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primaryFg">{initials}</span>
        <span className="hidden text-left md:block">
          <span className="block text-sm font-semibold leading-tight text-textStrong">{userInfo.FullName}</span>
          <span className="block text-xs text-subtle">{userInfo.UserType}</span>
        </span>
        <LuChevronDown size={16} className={`hidden text-subtle transition-transform md:block ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-60 rounded-2xl border border-border bg-surface p-1.5 shadow-elevated animate-pop">
          <div className="border-b border-divider px-3 pb-2.5 pt-1.5">
            <p className="text-sm font-semibold text-textStrong">{userInfo.FullName}</p>
            <p className="text-xs text-subtle">
              {userInfo.UserType} · {userInfo.Department_Name}
            </p>
          </div>
          <div className="py-1">
            <button type="button" className={`${item} text-text`} onClick={() => (setOpen(false), navigate('/profile'))}>
              <LuUserRound size={16} /> My Profile
            </button>
          </div>
          <div className="border-t border-divider pt-1">
            <button
              type="button"
              className={`${item} text-error`}
              onClick={() => {
                setOpen(false)
                logout()
                toast.success('Signed out')
                navigate('/login', { replace: true })
              }}
            >
              <LuLogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** App header: brand on the left; hotel dropdown, Home, Refresh, theme toggle, notifications and user menu on the right. */
export default function Topbar({ isMobile, collapsed = false, refreshKey = 0, onOpenDrawer, onRefresh }) {
  const navigate = useNavigate()
  const { isDark, toggle } = useTheme()
  const [spinning, setSpinning] = useState(false)

  const refresh = () => {
    onRefresh?.()
    refreshBadges()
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
        <button type="button" onClick={() => navigate('/')} className="flex min-w-0 items-center gap-3 rounded-2xl pr-2" aria-label="Baikalsphere home">
          <BrandMark size={38} />
          {!(collapsed && !isMobile) && <span className="hidden truncate text-lg font-bold tracking-tight text-textStrong sm:inline">Baikalsphere</span>}
        </button>
        {!isMobile && <span className="h-6 w-px shrink-0 bg-border" />}
      </div>
      <div className="hidden w-full max-w-sm md:block">
        <ModuleSearch />
      </div>
      <span className="hidden flex-1 sm:block" />
      <HotelSelect />

      <div className="flex shrink-0 items-center gap-2">
        <IconBtn icon={LuHouse} title="Back to Home" onClick={() => navigate('/')} className="hidden sm:inline-flex" />
        <IconBtn icon={LuRefreshCw} title="Refresh" onClick={refresh} iconClassName={spinning ? 'animate-spin' : ''} />
        <IconBtn icon={isDark ? LuSun : LuMoon} title={isDark ? 'Light mode' : 'Dark mode'} onClick={toggle} />
        <NotificationMenu reloadKey={refreshKey} />
        <span className="mx-1 hidden h-6 w-px bg-border sm:block" />
        <UserMenu />
        {isMobile && <IconBtn icon={LuMenu} title="Open menu" onClick={onOpenDrawer} />}
      </div>
    </header>
  )
}
