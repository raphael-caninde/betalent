/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { ClickmaxDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    clickmaxDb: ClickmaxKyselyDb
  }
}

/**
 * A class alias with correct types
 */
export class ClickmaxKyselyDb extends KyselyDb<ClickmaxDb> {
  constructor(options: KyselyDbOptions) {
    super(options, null)
  }
}

/**
 * A plugin with the `clickmaxDb` Kysely instance.
 */
export const clickmaxKyselyPlugin = kyselyPluginFactory({ prefix: 'clickmaxDb' }, ClickmaxKyselyDb)
