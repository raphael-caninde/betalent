import { tp } from '@clickmax/api-utils'
import { AnalyticsRoutes } from './analytics/routes.js'
import { AutocompleteRoutes } from './autocomplete/routes.js'
import { DashboardRoutes } from './dashboard/routes.js'
import { IngestRoutes } from './ingest/routes.js'
import { LeadActivitiesRoutes } from './lead-activities/routes.js'
import { LeadsRoutes } from './leads/routes.js'
import { ListsRoutes } from './lists/routes.js'
import { TagsRoutes } from './tags/routes.js'
import { UploadRoutes } from './uploads/routes.js'

export const routesPlugin = tp(async (app) => {
  await app
    .register(IngestRoutes)
    .register(LeadsRoutes)
    .register(ListsRoutes)
    .register(TagsRoutes)
    .register(UploadRoutes)
    .register(AnalyticsRoutes)
    .register(LeadActivitiesRoutes)
    .register(DashboardRoutes)
    .register(AutocompleteRoutes)
})
