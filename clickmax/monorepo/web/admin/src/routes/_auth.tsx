import { createFileRoute, Outlet } from '@tanstack/react-router'
import { Sidebar } from '@/shared/ui/sidebar'

export const Route = createFileRoute('/_auth')({
  component: Layout,
})

function Layout() {
  return (
    <div className="relative flex min-h-screen xxl:justify-center" id="main-container">
      <Sidebar />

      <div className="w-full">
        <main className="relative flex h-full flex-col items-center">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
