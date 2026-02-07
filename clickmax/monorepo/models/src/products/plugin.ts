/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { ProductsDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    productsDb: ProductsKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class ProductsKyselyDb extends KyselyDb<ProductsDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'products')
  }
}

/**
 * A plugin with the `productsDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const productsKyselyPlugin = kyselyPluginFactory({ prefix: 'productsDb' }, ProductsKyselyDb)
