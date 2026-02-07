import { CMConstants } from '@clickmax/constants'
import { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import { ApiKyselyDb } from '@clickmax/models/api'
import { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { CrmKyselyDb } from '@clickmax/models/crm'
import { EventsKyselyDb } from '@clickmax/models/events'
import { FlowsKyselyDb } from '@clickmax/models/flows'
import { FunnelsKyselyDb } from '@clickmax/models/funnels'
import { PaymentsKyselyDb } from '@clickmax/models/payments'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { Redis } from 'ioredis'
import { afterAll, beforeAll } from 'vitest'
import { TestEnv } from './environment.js'

export let db!: ClickmaxKyselyDb
export let apiDb!: ApiKyselyDb
export let paymentsDb!: PaymentsKyselyDb
export let productsDb!: ProductsKyselyDb
export let eventsDb!: EventsKyselyDb
export let affiliatesDb!: AffiliatesKyselyDb
export let funnelDb!: FunnelsKyselyDb
export let crmDb!: CrmKyselyDb
export let redisDb!: Redis
export let flowsDb!: FlowsKyselyDb

beforeAll(async () => {
  db = new ClickmaxKyselyDb(TestEnv)
  apiDb = new ApiKyselyDb(TestEnv)
  paymentsDb = new PaymentsKyselyDb(TestEnv)
  productsDb = new ProductsKyselyDb(TestEnv)
  eventsDb = new EventsKyselyDb(TestEnv)
  affiliatesDb = new AffiliatesKyselyDb(TestEnv)
  funnelDb = new FunnelsKyselyDb(TestEnv)
  crmDb = new CrmKyselyDb(TestEnv)
  flowsDb = new FlowsKyselyDb(TestEnv)
  redisDb = new Redis(TestEnv.CLICKMAX_REDIS_URL, CMConstants.Db.DefaultRedisOptions)
})

afterAll(async () => {
  await db[Symbol.asyncDispose]()
  await apiDb[Symbol.asyncDispose]()
  await paymentsDb[Symbol.asyncDispose]()
  await productsDb[Symbol.asyncDispose]()
  await eventsDb[Symbol.asyncDispose]()
  await affiliatesDb[Symbol.asyncDispose]()
  await funnelDb[Symbol.asyncDispose]()
  await crmDb[Symbol.asyncDispose]()
  await flowsDb[Symbol.asyncDispose]()
  await redisDb.disconnect()
})
