import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { PaymentsDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    paymentsDb: PaymentsKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class PaymentsKyselyDb extends KyselyDb<PaymentsDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'payments')
  }
}

/**
 * A plugin with the `paymentsDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const paymentsKyselyPlugin = kyselyPluginFactory({ prefix: 'paymentsDb' }, PaymentsKyselyDb)
