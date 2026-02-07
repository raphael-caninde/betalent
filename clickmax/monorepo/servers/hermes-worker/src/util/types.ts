import type { HermesEventDispatcher } from '@clickmax/hermes-core'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { EventsKyselyDb } from '@clickmax/models/events'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import type { Redis } from 'ioredis'
import type { AvvioMedicus } from 'medicus/avvio.js'
import type { Logger } from 'pino'

/**
 * Contexto compartilhado da aplicação
 */
export type HermesWorkers = {
  log: Logger
  redis: Redis
  hermesDb: HermesKyselyDb
  crmDb: CrmKyselyDb
  eventsDb: EventsKyselyDb
  apiDb: ApiKyselyDb
  dispatcher: HermesEventDispatcher
  medicus: AvvioMedicus<HermesWorkers>
}
