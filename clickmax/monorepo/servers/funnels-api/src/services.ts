import { tp } from '@clickmax/api-utils'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyInstance } from 'fastify'
import { EdgesService } from './edges/services.js'
import { FunnelsService } from './funnels/services.js'
import { NodesService } from './nodes/services.js'
import { FunnelStructureService } from './structure/services.js'

declare module 'fastify' {
  interface FastifyInstance {
    services: {
      funnels: FunnelsService
      funnelStructure: FunnelStructureService
      edges: EdgesService
      nodes: NodesService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate('services', createServices(scope.funnelsDb, scope.apiDb, scope.productsDb))
})

export function createServices(
  funnelsDb: FunnelsKyselyDb,
  apiDb: ApiKyselyDb,
  productsDb: ProductsKyselyDb,
): FastifyInstance['services'] {
  const funnelService = new FunnelsService(funnelsDb)
  const funnelStructureService = new FunnelStructureService(funnelsDb, apiDb, productsDb)
  const edgesService = new EdgesService(funnelsDb)
  const nodesService = new NodesService(funnelsDb, apiDb, productsDb)

  return {
    funnels: funnelService,
    funnelStructure: funnelStructureService,
    edges: edgesService,
    nodes: nodesService,
  }
}
