import { ApiKyselyDb } from '@clickmax/models/api'
import { CrmKyselyDb } from '@clickmax/models/crm'
import { FlowsKyselyDb } from '@clickmax/models/flows'
import { FunnelsKyselyDb } from '@clickmax/models/funnels'
import { HermesKyselyDb } from '@clickmax/models/hermes'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export let flowsDb!: FlowsKyselyDb
export let apiDb!: ApiKyselyDb
export let crmDb!: CrmKyselyDb
export let hermesDb!: HermesKyselyDb
export let productsDb!: ProductsKyselyDb
export let funnelsDb!: FunnelsKyselyDb

beforeAll(() => {
  flowsDb = new FlowsKyselyDb(Env)
  apiDb = new ApiKyselyDb(Env)
  crmDb = new CrmKyselyDb(Env)
  hermesDb = new HermesKyselyDb(Env)
  productsDb = new ProductsKyselyDb(Env)
  funnelsDb = new FunnelsKyselyDb(Env)
})

afterAll(async () => {
  await flowsDb[Symbol.asyncDispose]()
  await apiDb[Symbol.asyncDispose]()
  await crmDb[Symbol.asyncDispose]()
  await hermesDb[Symbol.asyncDispose]()
  await productsDb[Symbol.asyncDispose]()
})
