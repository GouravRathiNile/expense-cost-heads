'use client'

import { usePathname } from 'next/navigation'
import { Fragment, type ReactNode, useEffect, useState } from 'react'
import { useStoredValue } from '../lib/useStoredValue'
import Sidebar from './Sidebar'
import Toasts from './Toasts'
import Topbar from './Topbar'

/** Frame around every page: sidebar (a drawer on small screens), top bar and toasts. */
export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const [saved, save] = useStoredValue('baikalsphere.sidebarCollapsed')
  const collapsed = saved === '1'
  const [drawerOpenOn, setDrawerOpenOn] = useState<string | null>(null) // the page it was opened on, so it closes when the page changes
  const drawerOpen = drawerOpenOn === pathname
  const closeDrawer = () => setDrawerOpenOn(null)
  // Top bar Refresh: a new key remounts the current page so it loads its data again.
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawerOpenOn(null)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  return (
    <>
      <Sidebar collapsed={collapsed} drawerOpen={drawerOpen} onNavigate={closeDrawer} />
      {drawerOpen && <div className="fixed inset-0 z-[35] bg-scrim lg:hidden" onClick={closeDrawer} />}

      <div className={`flex min-h-screen flex-col transition-[margin] duration-200 ${collapsed ? 'lg:ml-side-collapsed' : 'lg:ml-side'}`}>
        <Topbar collapsed={collapsed} onToggleCollapse={() => save(collapsed ? '0' : '1')} onOpenDrawer={() => setDrawerOpenOn(pathname)} onRefresh={() => setRefreshKey((k) => k + 1)} />
        <main className="mx-auto w-full max-w-content flex-1 p-4 lg:p-6">
          <Fragment key={refreshKey}>{children}</Fragment>
        </main>
      </div>
      <Toasts />
    </>
  )
}
