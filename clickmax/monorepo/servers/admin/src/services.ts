import { tp } from '@clickmax/api-utils'
import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import { ClientsService } from './clients/services.js'
import type { AdminDispatcher } from './events/plugin.js'
import { OwnersService } from './owners/services.js'
import { ProductsService } from './products/services.js'
import { ProjectsService } from './projects/services.js'
import { UsersService } from './users/services.js'
import { definedInProd } from './util/assert.js'

declare module 'fastify' {
  interface FastifyInstance {
    adminServices: {
      products: ProductsService
      projects: ProjectsService
      clients: ClientsService
      owners: OwnersService
      users: UsersService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'adminServices',
    createServices(
      scope.apiDb,
      scope.productsDb,
      scope.affiliatesDb,
      scope.paymentsDb,
      scope.crmDb,
      scope.redis,
      scope.hermesDb,
      scope.log,
      scope.dispatcher,
    ),
  )
})

export function createServices(
  apiDb?: ApiKyselyDb,
  productsDb?: ProductsKyselyDb,
  affiliatesDb?: AffiliatesKyselyDb,
  paymentsDb?: PaymentsKyselyDb,
  crmDb?: CrmKyselyDb,
  redis?: FastifyInstance['redis'],
  hermesDb?: HermesKyselyDb,
  log?: FastifyBaseLogger,
  dispatcher = definedInProd<AdminDispatcher>('dispatcher'),
): FastifyInstance['adminServices'] {
  const productsService = new ProductsService(productsDb!, apiDb!, log!, dispatcher)
  const projectsService = new ProjectsService(apiDb!, affiliatesDb!, productsDb!, dispatcher!)
  const ownersService = new OwnersService(apiDb!, affiliatesDb!)
  const clientsService = new ClientsService(
    apiDb!,
    paymentsDb!,
    crmDb!,
    productsDb!,
    redis!,
    hermesDb!,
  )
  const usersService = new UsersService(dispatcher)

  return {
    products: productsService,
    projects: projectsService,
    owners: ownersService,
    clients: clientsService,
    users: usersService,
  }
}
