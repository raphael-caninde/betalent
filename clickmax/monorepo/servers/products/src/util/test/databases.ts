import { ApiKyselyDb } from '@clickmax/models/api'
import { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { PaymentsKyselyDb } from '@clickmax/models/payments'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

if (Env.CLICKMAX_ENV !== 'test') {
  throw new Error('This file can only be executed in test context')
}

export let db!: ClickmaxKyselyDb
export let productsDb!: ProductsKyselyDb
export let apiDb!: ApiKyselyDb
export let paymentsDb!: PaymentsKyselyDb

beforeAll(() => {
  db = new ClickmaxKyselyDb(Env)
  productsDb = new ProductsKyselyDb(Env)
  apiDb = new ApiKyselyDb(Env)
  paymentsDb = new PaymentsKyselyDb(Env)
})

afterAll(async () => {
  await db[Symbol.asyncDispose]()
  await productsDb[Symbol.asyncDispose]()
  await apiDb[Symbol.asyncDispose]()
  await paymentsDb[Symbol.asyncDispose]()
})
