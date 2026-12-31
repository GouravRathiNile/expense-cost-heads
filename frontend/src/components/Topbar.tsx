'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import type { IconType } from 'react-icons'
import { LuMenu, LuMoon, LuPanelLeft, LuRefreshCw, LuSun } from 'react-icons/lu'
import { findActiveModule } from '../lib/modules'
import { useTheme } from '../lib/useTheme'
import GlobalSearch from './GlobalSearch'

function BarButton({ icon: Icon, title, onClick, className = 'inline-flex', spin = false }: { icon: IconType; title: string; onClick: () => void; className?: string; spin?: boolean }) {
  return (
    <button type="button" onClick={onClick} title={title} aria-label={title} className={`h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-ink2 hover:border-line hover:bg-surface2 ${className}`}>
      <Icon size={17} className={spin ? 'animate-spin' : ''} />
    </button>
  )
}

function Breadcrumbs() {
  const pathname = usePathname()
  const module = findActiveModule(pathname)
  const current = 'truncate font-semibold'
  if (!module || pathname === module.path) {
    return (
      <nav aria-label="Breadcrumb" className="flex min-w-0">
        <span className={current}>{module?.label ?? (pathname === '/' ? 'Home' : 'Page not found')}</span>
      </nav>
    )
  }
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2">
      <Link href={module.path} className="truncate font-medium text-muted hover:underline">
        {module.label}
      </Link>
      <span className="text-faint">/</span>
      <span className={current}>PDF</span>
    </nav>
  )
}

interface Props {
  collapsed: boolean
  onToggleCollapse: () => void
  onOpenDrawer: () => void
  onRefresh: () => void
}

/** Top bar: menu button, breadcrumbs, search, Refresh and dark mode. */
export default function Topbar({ collapsed, onToggleCollapse, onOpenDrawer, onRefresh }: Props) {
  const { isDark, toggle } = useTheme()
  const [spinning, setSpinning] = useState(false)

  const refresh = () => {
    onRefresh()
    setSpinning(true)
    setTimeout(() => setSpinning(false), 600)
  }

  return (
    <header className="sticky top-0 z-30 flex h-top shrink-0 items-center gap-2 border-b border-line bg-bar px-3.5 backdrop-blur-[10px] backdrop-saturate-[1.4] md:gap-3.5 lg:px-6">
      <BarButton icon={LuMenu} title="Open menu" onClick={onOpenDrawer} className="inline-flex lg:hidden" />
      <BarButton icon={LuPanelLeft} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={onToggleCollapse} className="hidden lg:inline-flex" />
      <Breadcrumbs />
      <span className="flex-1" />
      <GlobalSearch />
      <div className="flex shrink-0 gap-1">
        <BarButton icon={LuRefreshCw} title="Refresh" onClick={refresh} spin={spinning} />
        <BarButton icon={isDark ? LuSun : LuMoon} title={isDark ? 'Light mode' : 'Dark mode'} onClick={toggle} />
      </div>
    </header>
  )
}
