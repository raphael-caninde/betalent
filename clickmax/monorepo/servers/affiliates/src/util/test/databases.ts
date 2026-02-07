import { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import { ApiKyselyDb } from '@clickmax/models/api'
import { PaymentsKyselyDb } from '@clickmax/models/payments'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export let affiliatesDb!: AffiliatesKyselyDb
export let paymentsDb!: PaymentsKyselyDb
export let productsDb!: ProductsKyselyDb
export let apiDb!: ApiKyselyDb

beforeAll(() => {
  affiliatesDb = new AffiliatesKyselyDb(Env)
  paymentsDb = new PaymentsKyselyDb(Env)
  productsDb = new ProductsKyselyDb(Env)
  apiDb = new ApiKyselyDb(Env)
})

afterAll(async () => {
  await affiliatesDb[Symbol.asyncDispose]()
  await paymentsDb[Symbol.asyncDispose]()
  await productsDb[Symbol.asyncDispose]()
  await apiDb[Symbol.asyncDispose]()
})
