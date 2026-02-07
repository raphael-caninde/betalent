import { tp } from '@clickmax/api-utils'
import type { ClickhouseKyselyDb } from '@clickmax/clickhouse'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { FastifyQueues } from '@clickmax/queues'
import type { StorageS3 } from '@clickmax/storage'
import type { Redis } from 'ioredis'
import { AnalyticsService } from './analytics/service.js'
import { PlanService } from './auth/plans.js'
import { AuthService } from './auth/service.js'
import { DeliveryService } from './delivery/services.js'
import type { TemisDispatcher } from './events/plugin.js'
import { MobileService } from './mobile/services.js'
import { PacksService } from './packs/services.js'
import { ProjectsService } from './projects/service.js'
import { UsersService } from './users/services.js'
import { definedInProd } from './util/assert.js'

declare module 'fastify' {
  interface FastifyInstance {
    services: {
      planService: PlanService
      authService: AuthService
      deliveryService: DeliveryService
      mobileService: MobileService
      analyticsService: AnalyticsService
      projectsService: ProjectsService
      usersService: UsersService
      packsService: PacksService
    }
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'services',
    createServices(
      scope.clickmaxDb,
      scope.redis,
      scope.clickhouse,
      scope.queues,
      scope.s3,
      scope.dispatcher,
    ),
  )
})

export function createServices(
  db: ClickmaxKyselyDb,
  redis: Redis,
  clickhouseDb: ClickhouseKyselyDb,
  queues = definedInProd<FastifyQueues>('queues'),
  s3 = definedInProd<StorageS3>('s3'),
  dispatcher = definedInProd<TemisDispatcher>('dispatcher'),
) {
  const planService = new PlanService(db)

  return {
    analyticsService: new AnalyticsService(clickhouseDb, db),
    planService,
    authService: new AuthService(db, planService, dispatcher),
    deliveryService: new DeliveryService(db, s3, dispatcher),
    mobileService: new MobileService(db, redis),
    projectsService: new ProjectsService(db, queues, s3),
    usersService: new UsersService(db, s3),
    packsService: new PacksService(db),
  }
}
