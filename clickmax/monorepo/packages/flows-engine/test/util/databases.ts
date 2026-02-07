import { CMConstants } from '@clickmax/constants'
import { CrmKyselyDb } from '@clickmax/models/crm'
import { EventsKyselyDb } from '@clickmax/models/events'
import { FlowsKyselyDb } from '@clickmax/models/flows'
import { Redis } from 'ioredis'
import { afterAll, beforeAll } from 'vitest'
import { TestEnv } from './environment.js'

export let flowsDb!: FlowsKyselyDb
export let crmDb!: CrmKyselyDb
export let eventsDb!: EventsKyselyDb
export let redisDb!: Redis

beforeAll(() => {
  flowsDb = new FlowsKyselyDb(TestEnv)
  crmDb = new CrmKyselyDb(TestEnv)
  eventsDb = new EventsKyselyDb(TestEnv)

  redisDb = new Redis(TestEnv.CLICKMAX_REDIS_URL, CMConstants.Db.DefaultRedisOptions)
})

afterAll(async () => {
  await flowsDb[Symbol.asyncDispose]()
  await crmDb[Symbol.asyncDispose]()
  await eventsDb[Symbol.asyncDispose]()
  await redisDb.disconnect()
})
