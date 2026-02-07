import type { AccessSchema, ProfileSchema } from '@clickmax/temis-sdk'
import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

export const Route = createRootRouteWithContext<{
  user: { profile: ProfileSchema; access: AccessSchema }
  queryClient: QueryClient
}>()({
  component: RootPage,
})

function RootPage() {
  return <Outlet />
}
