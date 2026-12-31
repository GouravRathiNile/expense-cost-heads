'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { IconType } from 'react-icons'
import { LuHouse } from 'react-icons/lu'
import { MODULES, findActiveModule } from '../lib/modules'
import BrandMark from './BrandMark'

const APP_VERSION = 'v1.0.0'

interface Props {
  /** Icons only (large screens). The drawer on small screens always shows the labels. */
  collapsed: boolean
  drawerOpen: boolean
  onNavigate: () => void
}

/** Dark navy navigation: brand on top, then Home and every module. */
export default function Sidebar({ collapsed, drawerOpen, onNavigate }: Props) {
  const pathname = usePathname()
  const activeModule = findActiveModule(pathname)
  const label = collapsed ? 'lg:hidden' : ''

  const item = (path: string, text: string, Icon: IconType, active: boolean) => (
    <Link
      key={path}
      href={path}
      onClick={onNavigate}
      title={text}
      aria-current={active ? 'page' : undefined}
      className={`relative flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-[9px] font-medium hover:bg-navy2 hover:text-onFill ${collapsed ? 'lg:justify-center lg:py-[11px]' : ''} ${
        active ? 'bg-navy2 text-onFill before:absolute before:inset-y-2 before:-left-3 before:w-[3px] before:rounded-r-[3px] before:bg-gold' : 'text-navyText'
      }`}
    >
      <Icon size={18} className="shrink-0" />
      <span className={label}>{text}</span>
    </Link>
  )

  return (
    <aside
      aria-label="Primary"
      className={`fixed inset-y-0 left-0 z-40 flex w-side flex-col bg-navy transition-all duration-200 lg:visible lg:translate-x-0 ${collapsed ? 'lg:w-side-collapsed' : ''} ${
        drawerOpen ? '' : 'invisible -translate-x-full'
      }`}
    >
      <Link href="/" onClick={onNavigate} aria-label="Baikalsphere home" className={`flex h-top shrink-0 items-center gap-3 border-b border-navyLine px-[18px] ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
        <BrandMark />
        <span className={label}>
          <b className="block text-lg font-bold leading-[1.1] text-onFill">Baikalsphere</b>
          <span className="mt-0.5 block text-2xs uppercase tracking-[0.14em] text-gold">Expense master</span>
        </span>
      </Link>

      <nav aria-label="Modules" className="flex-1 overflow-y-auto px-3 py-3.5">
        <p className={`px-2.5 pb-1.5 text-2xs uppercase tracking-[0.14em] text-navyMuted ${label}`}>Workspace</p>
        {item('/', 'Home', LuHouse, pathname === '/')}
        {MODULES.map((m) => item(m.path, m.label, m.icon, m === activeModule))}
      </nav>

      <p className={`shrink-0 border-t border-navyLine px-[18px] py-3 text-xs text-navyMuted ${collapsed ? 'lg:px-0 lg:text-center' : ''}`}>
        {APP_VERSION}
        <span className={label}> · © Baikalsphere</span>
      </p>
    </aside>
  )
}
