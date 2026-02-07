import { tp } from '@clickmax/api-utils'
import { ClientsRoutes } from './clients/routes.js'
import { OwnersRoutes } from './owners/routes.js'
import { ProductsRoutes } from './products/routes.js'
import { ProjectsRoutes } from './projects/routes.js'
import { UsersRoutes } from './users/routes.js'

export const routesPlugin = tp(async (app) => {
  await app
    .register(ProductsRoutes)
    .register(ProjectsRoutes)
    .register(OwnersRoutes)
    .register(ClientsRoutes)
    .register(UsersRoutes)
})
