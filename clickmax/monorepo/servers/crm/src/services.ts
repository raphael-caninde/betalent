import { tp } from '@clickmax/api-utils'
import type { ClickhouseKyselyDb } from '@clickmax/clickhouse'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyQueues } from '@clickmax/queues'
import type { StorageS3 } from '@clickmax/storage'
import type { FastifyInstance } from 'fastify'
import { AnalyticsService } from './analytics/service.js'
import { AutocompleteService } from './autocomplete/services.js'
import { DashboardService } from './dashboard/services.js'
import type { CrmDispatcher } from './events/plugin.js'
import { LeadActivitiesService } from './lead-activities/services.js'
import { LeadsService } from './leads/services.js'
import { ListsService } from './lists/services.js'
import { TagsServices } from './tags/services.js'

declare module 'fastify' {
  interface FastifyInstance {
    crmServices: {
      leads: LeadsService
      lists: ListsService
      tags: TagsServices
      analytics: AnalyticsService
      leadsActivities: LeadActivitiesService
      dashboard: DashboardService
      autocomplete: AutocompleteService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'crmServices',
    createServices(
      scope.clickmaxDb,
      scope.crmDb,
      scope.apiDb,
      scope.productsDb,
      scope.hermesDb,
      scope.paymentsDb,
      scope.clickhouse,
      scope.flowsDb,
      scope.funnelsDb,
      scope.dispatcher,
      scope.queues,
      scope.s3,
    ),
  )
})

export function createServices(
  db: ClickmaxKyselyDb,
  crmDb: CrmKyselyDb,
  apiDb: ApiKyselyDb,
  productsDb: ProductsKyselyDb,
  hermesDb: HermesKyselyDb,
  paymentsDb: PaymentsKyselyDb,
  clickhouseDb: ClickhouseKyselyDb,
  flowsDb: FlowsKyselyDb,
  funnelsDb: FunnelsKyselyDb,
  dispatcher?: CrmDispatcher,
  queues?: FastifyQueues,
  s3?: StorageS3,
): FastifyInstance['crmServices'] {
  const tagsServices = new TagsServices(db, crmDb, dispatcher)
  const leadsService = new LeadsService(
    db,
    crmDb,
    apiDb,
    tagsServices,
    paymentsDb,
    productsDb,
    queues,
    dispatcher,
  )
  const listsService = new ListsService(crmDb, leadsService, apiDb, db, tagsServices)

  const analyticsService = new AnalyticsService(crmDb)

  const leadActivitiesService = new LeadActivitiesService(
    crmDb,
    apiDb,
    hermesDb,
    paymentsDb,
    productsDb,
    s3,
  )

  const dashboardService = new DashboardService(
    crmDb,
    apiDb,
    hermesDb,
    paymentsDb,
    productsDb,
    clickhouseDb,
    flowsDb,
    funnelsDb,
    s3,
  )

  const autocompleteService = new AutocompleteService(db)

  return {
    leads: leadsService,
    lists: listsService,
    tags: tagsServices,
    analytics: analyticsService,
    leadsActivities: leadActivitiesService,
    dashboard: dashboardService,
    autocomplete: autocompleteService,
  }
}
