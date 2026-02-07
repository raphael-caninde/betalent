import { tp } from '@clickmax/api-utils'
import { AffiliateDashboardRoutes } from './affiliateDashboard/routes.js'
import { AffiliationRoutes } from './affiliations/routes.js'
import { AffiliationConfigRoutes } from './configs/routes.js'
import { ExternalRoutes } from './external/routes.js'
import { MarketplaceRoutes } from './marketplace/routes.js'
import { AffiliationOfferRoutes } from './offers/routes.js'
import { ProjectAffiliationRoutes } from './projectAffiliations/routes.js'
import { RankingRoutes } from './ranking/routes.js'

export const routesPlugin = tp(async (app) => {
  await app
    .register(AffiliationRoutes)
    .register(AffiliationOfferRoutes)
    .register(AffiliationConfigRoutes)
    .register(ExternalRoutes)
    .register(MarketplaceRoutes)
    .register(AffiliateDashboardRoutes)
    .register(RankingRoutes)
    .register(ProjectAffiliationRoutes)
})
