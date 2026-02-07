import { tp } from '@clickmax/api-utils'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyInstance } from 'fastify'
import { DrawersService } from './drawers/services.js'
import { FlowsService } from './flows/service.js'

declare module 'fastify' {
  interface FastifyInstance {
    apiServices: {
      flows: FlowsService
      drawers: DrawersService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'apiServices',
    createServices(
      scope.flowsDb,
      scope.apiDb,
      scope.crmDb,
      scope.hermesDb,
      scope.productsDb,
      scope.funnelsDb,
    ),
  )
})

export function createServices(
  flowsDb: FlowsKyselyDb,
  apiDb: ApiKyselyDb,
  crmDb: CrmKyselyDb,
  hermesDb: HermesKyselyDb,
  productsDb: ProductsKyselyDb,
  funnelsDb: FunnelsKyselyDb,
): FastifyInstance['apiServices'] {
  const flowsService = new FlowsService(flowsDb, apiDb, crmDb, hermesDb, productsDb)
  const drawersService = new DrawersService(apiDb, funnelsDb)

  return {
    flows: flowsService,
    drawers: drawersService,
  }
}
