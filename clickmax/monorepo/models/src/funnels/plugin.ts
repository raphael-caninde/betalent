/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { FunnelsDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    funnelsDb: FunnelsKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class FunnelsKyselyDb extends KyselyDb<FunnelsDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'funnels')
  }
}

/**
 * A plugin with the `funnelsDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const funnelsKyselyPlugin = kyselyPluginFactory({ prefix: 'funnelsDb' }, FunnelsKyselyDb)
