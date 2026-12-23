import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { useRouteMeta } from '../../router/routeMeta'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { OfflineBanner } from '../common/OfflineBanner'

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { title } = useRouteMeta()
  useDocumentTitle(title)

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="lg:pl-[290px]">
        <TopBar
          title={title}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        {/* Connection status stays pinned under the bar — it must never be
            something you have to scroll back up to find. */}
        <div className="sticky top-16 z-20">
          <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
            <OfflineBanner />
          </div>
        </div>

        <main className="min-h-[calc(100vh-4rem)] px-4 py-4 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
