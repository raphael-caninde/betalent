import { tp } from '@clickmax/api-utils'
import { DrawersRouter } from './drawers/routes.js'
import { EngineRoutes } from './engine/routes.js'
import { FlowsRoutes } from './flows/routes.js'

export const routesPlugin = tp(async (scope) => {
  await scope.register(FlowsRoutes)
  await scope.register(DrawersRouter)
  await scope.register(EngineRoutes)
})
