'use client'

import { Fragment, type ReactNode, useState } from 'react'
import { createPortal } from 'react-dom'
import { Toaster } from 'react-hot-toast'
import { useIsMobile } from '../lib/useIsMobile'
import { useStoredValue } from '../lib/useStoredValue'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

/** Frame around every page: top bar, sidebar (a drawer on mobile) and toasts. */
export default function AppShell({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile()
  const [saved, save] = useStoredValue('baikalsphere.sidebarCollapsed')
  const collapsed = saved === '1'
  const [drawerOpen, setDrawerOpen] = useState(false)
  // Topbar Refresh: a new key remounts the current page so it loads its data again.
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <div className="flex h-full flex-col bg-background">
      <Topbar isMobile={isMobile} collapsed={collapsed} onOpenDrawer={() => setDrawerOpen(true)} onRefresh={() => setRefreshKey((k) => k + 1)} />

      <div className="flex min-h-0 flex-1">
        <aside className={`hidden shrink-0 transition-[width] duration-200 md:block ${collapsed ? 'w-[76px]' : 'w-[264px]'}`}>
          <Sidebar collapsed={collapsed} onToggleCollapse={() => save(collapsed ? '0' : '1')} />
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-content p-4 md:p-6 lg:p-8">
            <Fragment key={refreshKey}>{children}</Fragment>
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

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            borderRadius: 22,
            fontSize: 13,
            padding: '10px 14px',
            background: 'var(--c-surface)',
            color: 'var(--c-text)',
            border: '1px solid var(--c-border)',
            boxShadow: 'var(--c-shadowElevated)',
          },
        }}
      />
    </div>
  )
}
