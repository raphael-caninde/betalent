import { tp } from '@clickmax/api-utils'
import { coreRoutes } from './core/routes.js'

export const routesPlugin = tp(async (scope) => {
  await scope.register(coreRoutes)
})
