import type { GetProfile2xx } from '@clickmax/temis-sdk'
import NiceModal from '@ebay/nice-modal-react'
import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { ErrorPage } from '@/components/organisms/error'

export const Route = createRootRouteWithContext<{
  user: GetProfile2xx
  queryClient: QueryClient
  preview?: any
}>()({
  component: RootPage,
  notFoundComponent: () => <ErrorPage type="NotFound" />,
  errorComponent: () => <ErrorPage type="Error" />,
})

function RootPage() {
  return (
    <NiceModal.Provider>
      <Outlet />
    </NiceModal.Provider>
  )
}
