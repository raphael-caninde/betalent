import { tp } from '@clickmax/api-utils'
import { analyticsRoutes } from './analytics/routes.js'
import { authRoutes } from './auth/routes.js'
import { deliveryRoutes } from './delivery/routes.js'
import { mobileRoutes } from './mobile/routes.js'
import { packsRoutes } from './packs/routes.js'
import { projectsRoutes } from './projects/route.js'
import { usersRoutes } from './users/routes.js'

export const routesPlugin = tp(async (scope) => {
  await scope
    .register(authRoutes)
    .register(mobileRoutes)
    .register(deliveryRoutes)
    .register(analyticsRoutes)
    .register(projectsRoutes)
    .register(usersRoutes)
    .register(packsRoutes)
})
