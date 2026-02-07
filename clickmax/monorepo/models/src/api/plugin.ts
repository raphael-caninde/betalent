/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { ApiDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    apiDb: ApiKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class ApiKyselyDb extends KyselyDb<ApiDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'api')
  }
}

/**
 * A plugin with the `apiDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const apiKyselyPlugin = kyselyPluginFactory({ prefix: 'apiDb' }, ApiKyselyDb)
