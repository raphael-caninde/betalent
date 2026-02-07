import { CrmKyselyDb } from '@clickmax/models/crm'
import { HermesKyselyDb } from '@clickmax/models/hermes'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export let hermesDb!: HermesKyselyDb
export let crmDb!: CrmKyselyDb

beforeAll(() => {
  hermesDb = new HermesKyselyDb(Env)
  crmDb = new CrmKyselyDb(Env)
})

afterAll(async () => {
  await hermesDb[Symbol.asyncDispose]()
  await crmDb[Symbol.asyncDispose]()
})
