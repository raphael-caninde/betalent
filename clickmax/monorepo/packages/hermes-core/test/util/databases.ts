import { CMConstants } from '@clickmax/constants'
import { ApiKyselyDb } from '@clickmax/models/api'
import { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { CrmKyselyDb } from '@clickmax/models/crm'
import { EventsKyselyDb } from '@clickmax/models/events'
import { HermesKyselyDb } from '@clickmax/models/hermes'
import { Redis } from 'ioredis'
import { afterAll, beforeAll } from 'vitest'
import { TestEnv } from './enviroments.js'

export let hermesDb!: HermesKyselyDb
export let crmDb!: CrmKyselyDb
export let apiDb!: ApiKyselyDb
export let redisDb!: Redis
export let eventsDb!: EventsKyselyDb
export let clickmaxDb!: ClickmaxKyselyDb

beforeAll(() => {
  hermesDb = new HermesKyselyDb(TestEnv)
  crmDb = new CrmKyselyDb(TestEnv)
  apiDb = new ApiKyselyDb(TestEnv)
  eventsDb = new EventsKyselyDb(TestEnv)
  clickmaxDb = new ClickmaxKyselyDb(TestEnv)

  redisDb = new Redis(TestEnv.CLICKMAX_REDIS_URL, CMConstants.Db.DefaultRedisOptions)
})

afterAll(async () => {
  await hermesDb[Symbol.asyncDispose]()
  await crmDb[Symbol.asyncDispose]()
  await apiDb[Symbol.asyncDispose]()
  await eventsDb[Symbol.asyncDispose]()
  await clickmaxDb[Symbol.asyncDispose]()
  await redisDb.disconnect()
})
