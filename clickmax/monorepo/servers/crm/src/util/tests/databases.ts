import type { ClickhouseKyselyDb } from '@clickmax/clickhouse'
import { ApiKyselyDb } from '@clickmax/models/api'
import { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { CrmKyselyDb } from '@clickmax/models/crm'
import { EventsKyselyDb } from '@clickmax/models/events'
import { FlowsKyselyDb } from '@clickmax/models/flows'
import { FunnelsKyselyDb } from '@clickmax/models/funnels'
import { HermesKyselyDb } from '@clickmax/models/hermes'
import { PaymentsKyselyDb } from '@clickmax/models/payments'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export let crmDb!: CrmKyselyDb
export let apiDb!: ApiKyselyDb
export let hermesDb!: HermesKyselyDb
export let eventsDb!: EventsKyselyDb
export let productsDb!: ProductsKyselyDb
export let paymentsDb!: PaymentsKyselyDb
export let clickhouseDb!: ClickhouseKyselyDb
export let flowsDb!: FlowsKyselyDb
export let funnelsDb!: FunnelsKyselyDb
export let db!: ClickmaxKyselyDb

beforeAll(() => {
  crmDb = new CrmKyselyDb(Env)
  apiDb = new ApiKyselyDb(Env)
  eventsDb = new EventsKyselyDb(Env)
  hermesDb = new HermesKyselyDb(Env)
  paymentsDb = new PaymentsKyselyDb(Env)
  productsDb = new ProductsKyselyDb(Env)
  flowsDb = new FlowsKyselyDb(Env)
  funnelsDb = new FunnelsKyselyDb(Env)
  db = new ClickmaxKyselyDb(Env)
})

afterAll(async () => {
  await hermesDb[Symbol.asyncDispose]()
  await crmDb[Symbol.asyncDispose]()
  await apiDb[Symbol.asyncDispose]()
  await eventsDb[Symbol.asyncDispose]()
  await paymentsDb[Symbol.asyncDispose]()
  await productsDb[Symbol.asyncDispose]()
  await flowsDb[Symbol.asyncDispose]()
  await db[Symbol.asyncDispose]()
})
