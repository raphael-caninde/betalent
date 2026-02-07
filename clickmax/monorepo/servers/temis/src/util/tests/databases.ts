import { type ClickhouseKyselyDb, ClickmaxClickhouseDb } from '@clickmax/clickhouse'
import { CMConstants } from '@clickmax/constants'
import { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { Redis } from 'ioredis'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export let db!: ClickmaxKyselyDb
export let redisDb!: Redis
export let clickhouse!: ClickhouseKyselyDb

beforeAll(() => {
  db = new ClickmaxKyselyDb(Env)
  redisDb = new Redis(Env.CLICKMAX_REDIS_URL, CMConstants.Db.DefaultRedisOptions)
  clickhouse = new ClickmaxClickhouseDb(Env)
})

afterAll(async () => {
  await db[Symbol.asyncDispose]()
  await redisDb.disconnect()
})
