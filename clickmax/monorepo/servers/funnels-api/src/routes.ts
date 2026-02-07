import { tp } from '@clickmax/api-utils'
import { EdgesRoutes } from './edges/routes.js'
import { FunnelsRoutes } from './funnels/routes.js'
import { NodesRoutes } from './nodes/routes.js'
import { FunnelStructureRoutes } from './structure/routes.js'

export const routesPlugin = tp(async (app) => {
  await app.register(FunnelsRoutes)
  await app.register(FunnelStructureRoutes)
  await app.register(EdgesRoutes)
  await app.register(NodesRoutes)
})
