import { Suspense, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Outlet, useLocation } from 'react-router-dom'
import useIsMobile from '../hooks/useIsMobile'
import Loader from '../components/Loader'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function AppLayout() {
  const isMobile = useIsMobile()
  const { pathname } = useLocation()
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('baikalsphere.sidebarCollapsed') === '1')
  const [drawerOpen, setDrawerOpen] = useState(false)
  // Topbar Refresh: a new key remounts the current page so it loads its data again.
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => setDrawerOpen(false), [pathname, isMobile])
  useEffect(() => localStorage.setItem('baikalsphere.sidebarCollapsed', collapsed ? '1' : '0'), [collapsed])

  return (
    <div className="flex h-full flex-col bg-background">
      <Topbar isMobile={isMobile} collapsed={collapsed} refreshKey={refreshKey} onOpenDrawer={() => setDrawerOpen(true)} onRefresh={() => setRefreshKey((k) => k + 1)} />

      <div className="flex min-h-0 flex-1">
        {!isMobile && (
          <aside className={`shrink-0 transition-[width] duration-200 ${collapsed ? 'w-[76px]' : 'w-[264px]'}`}>
            <Sidebar collapsed={collapsed} refreshKey={refreshKey} onToggleCollapse={() => setCollapsed((c) => !c)} />
          </aside>
        )}
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-content p-4 md:p-6 lg:p-8">
            <Suspense fallback={<Loader />}>
              <Outlet key={refreshKey} />
            </Suspense>
          </div>
        </main>
      </div>

      {isMobile &&
        drawerOpen &&
        createPortal(
          <div className="fixed inset-0 z-50" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-scrim animate-fade" onClick={() => setDrawerOpen(false)} />
            <aside className="absolute inset-y-0 right-0 w-[304px] max-w-[85%] overflow-hidden rounded-l-sheet shadow-elevated animate-slide-left">
              <Sidebar variant="drawer" onNavigate={() => setDrawerOpen(false)} onClose={() => setDrawerOpen(false)} />
            </aside>
          </div>,
          document.body,
        )}
    </div>
  )
}
