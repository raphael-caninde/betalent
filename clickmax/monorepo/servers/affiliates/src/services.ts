import { tp } from '@clickmax/api-utils'
import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { EditorKyselyDb } from '@clickmax/models/editor'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyInstance } from 'fastify'
import { AffiliateDashboardService } from './affiliateDashboard/services.js'
import { AffiliationService } from './affiliations/services.js'
import { AffiliationConfigService } from './configs/services.js'
import type { AffiliatesDispatcher } from './events/index.js'
import { ExternalService } from './external/services.js'
import { MarketplaceService } from './marketplace/services.js'
import { AffiliationOfferService } from './offers/services.js'
import { ProjectAffiliationService } from './projectAffiliations/services.js'
import { definedInProd } from './util/assert.js'

declare module 'fastify' {
  interface FastifyInstance {
    services: {
      affiliation: AffiliationService
      affiliationOffer: AffiliationOfferService
      affiliationConfig: AffiliationConfigService
      external: ExternalService
      marketplace: MarketplaceService
      affiliateDashboard: AffiliateDashboardService
      projectAffiliation: ProjectAffiliationService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'services',
    createServices(
      scope.affiliatesDb,
      scope.paymentsDb,
      scope.productsDb,
      scope.apiDb,
      scope.redis,
      scope.funnelsDb,
      scope.s3,
      scope.flowsDb,
      scope.editorDb,
      scope.dispatcher,
    ),
  )
})

export function createServices(
  affiliateDb: AffiliatesKyselyDb,
  paymentsDb?: PaymentsKyselyDb,
  productsDb?: ProductsKyselyDb,
  apiDb?: ApiKyselyDb,
  redis?: FastifyInstance['redis'],
  funnelsDb?: FunnelsKyselyDb,
  s3?: FastifyInstance['s3'],
  flowsDb?: FlowsKyselyDb,
  editorDb?: EditorKyselyDb,
  dispatcher = definedInProd<AffiliatesDispatcher>('dispatcher'),
): FastifyInstance['services'] {
  const affiliationService = new AffiliationService(affiliateDb, paymentsDb!, productsDb!, apiDb!)
  const affiliationOfferService = new AffiliationOfferService(affiliateDb, productsDb!)
  const marketplaceService = new MarketplaceService(affiliateDb, apiDb!, productsDb!)
  const projectAffiliationService = new ProjectAffiliationService(
    affiliateDb,
    apiDb!,
    paymentsDb!,
    marketplaceService,
    dispatcher,
  )
  const affiliationConfigService = new AffiliationConfigService(
    affiliateDb,
    apiDb!,
    affiliationService,
    s3!,
    funnelsDb!,
    projectAffiliationService,
    flowsDb!,
    editorDb!,
    dispatcher,
  )
  projectAffiliationService.affiliationConfigService = affiliationConfigService
  const affiliateDashboardService = new AffiliateDashboardService(
    affiliateDb,
    apiDb!,
    productsDb!,
    affiliationConfigService,
  )
  const externalService = new ExternalService(apiDb!, paymentsDb!, redis!)
  return {
    affiliation: affiliationService,
    affiliationOffer: affiliationOfferService,
    affiliationConfig: affiliationConfigService,
    marketplace: marketplaceService,
    affiliateDashboard: affiliateDashboardService,
    external: externalService,
    projectAffiliation: projectAffiliationService,
  }
}
