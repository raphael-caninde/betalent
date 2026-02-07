/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { FlowsDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    flowsDb: FlowsKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class FlowsKyselyDb extends KyselyDb<FlowsDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'flows')
  }
}

/**
 * A plugin with the `flowsDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const flowsKyselyPlugin = kyselyPluginFactory({ prefix: 'flowsDb' }, FlowsKyselyDb)
