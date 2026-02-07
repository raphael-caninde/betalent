import { ApiKyselyDb } from '@clickmax/models/api'
import { FunnelsKyselyDb } from '@clickmax/models/funnels'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

export let apiDb!: ApiKyselyDb
export let funnelsDb!: FunnelsKyselyDb
export let productsDb!: ProductsKyselyDb

beforeAll(() => {
  apiDb = new ApiKyselyDb(Env)
  funnelsDb = new FunnelsKyselyDb(Env)
  productsDb = new ProductsKyselyDb(Env)
})

afterAll(async () => {
  await apiDb[Symbol.asyncDispose]()
  await funnelsDb[Symbol.asyncDispose]()
  await productsDb[Symbol.asyncDispose]()
})
