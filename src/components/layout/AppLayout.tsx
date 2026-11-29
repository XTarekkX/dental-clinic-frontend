import { Outlet } from 'react-router-dom'
import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { useRouteMeta } from '../../router/routeMeta'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { OfflineBanner } from '../common/OfflineBanner'

export function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { title, crumbs } = useRouteMeta()
  useDocumentTitle(title)

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-slate-50">
      <Sidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="lg:pl-[290px]">
        <TopBar
          title={title}
          crumbs={crumbs}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="min-h-[calc(100vh-80px)] px-4 py-4 sm:px-6 sm:py-6">
          <div className="mx-auto max-w-7xl">
            <OfflineBanner />
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
