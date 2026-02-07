import type { ProfileSchema } from '@clickmax/temis-sdk'
import type { QueryClient } from '@tanstack/react-query'
import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'

export const Route = createRootRouteWithContext<{
  user: { profile: ProfileSchema }
  queryClient: QueryClient

  preview?: any
}>()({
  component: Outlet,
})
