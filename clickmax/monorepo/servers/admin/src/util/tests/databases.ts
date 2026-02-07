import { ApiKyselyDb } from '@clickmax/models/api'
import { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { ProductsKyselyDb } from '@clickmax/models/products'
import { afterAll, beforeAll } from 'vitest'
import { Env } from '../environment.js'

export let apiDb!: ApiKyselyDb
export let productsDb!: ProductsKyselyDb
export let db!: ClickmaxKyselyDb

beforeAll(() => {
  apiDb = new ApiKyselyDb(Env)
  productsDb = new ProductsKyselyDb(Env)
  db = new ClickmaxKyselyDb(Env)
})

afterAll(async () => {
  await apiDb[Symbol.asyncDispose]()
  await productsDb[Symbol.asyncDispose]()
  await db[Symbol.asyncDispose]()
})
