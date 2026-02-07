/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { CrmDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    crmDb: CrmKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class CrmKyselyDb extends KyselyDb<CrmDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'crm')
  }
}

/**
 * A plugin with the `crmDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const crmKyselyPlugin = kyselyPluginFactory({ prefix: 'crmDb' }, CrmKyselyDb)
