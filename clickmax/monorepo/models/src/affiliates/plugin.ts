/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { AffiliatesDb } from './index.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    affiliatesDb: AffiliatesKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class AffiliatesKyselyDb extends KyselyDb<AffiliatesDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'affiliates')
  }
}

/**
 * A plugin with the `affiliatesDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const affiliatesKyselyPlugin = kyselyPluginFactory(
  { prefix: 'affiliatesDb' },
  AffiliatesKyselyDb,
)
