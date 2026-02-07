/// <reference types="fastify" />

import { KyselyDb, type KyselyDbOptions, kyselyPluginFactory } from '../base/index.js'
import type { EventsDb } from './types.js'

declare module 'fastify' {
  interface FastifyInstance {
    /** @deprecated use `ClickmaxKyselyDb` */
    eventsDb: EventsKyselyDb
  }
}

/**
 * A class alias with correct types
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export class EventsKyselyDb extends KyselyDb<EventsDb> {
  constructor(options: KyselyDbOptions) {
    super(options, 'events')
  }
}

/**
 * A plugin with the `eventsDb` Kysely instance.
 *
 * @deprecated use `ClickmaxKyselyDb`
 */
export const eventsKyselyPlugin = kyselyPluginFactory({ prefix: 'eventsDb' }, EventsKyselyDb)
