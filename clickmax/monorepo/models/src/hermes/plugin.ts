/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { HermesDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    hermesDb: HermesKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class HermesKyselyDb extends KyselyDb<HermesDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'hermes')
  }
}

/**
 * A plugin with the `hermesDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const hermesKyselyPlugin = kyselyPluginFactory({ prefix: 'hermesDb' }, HermesKyselyDb)
