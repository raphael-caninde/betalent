import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { EventsKyselyDb } from '@clickmax/models/events'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { Redis } from 'ioredis'
import type { AvvioMedicus } from 'medicus/avvio.js'
import type { Logger } from 'pino'

export type FlowWorkers = {
  /**
   * Logger do worker
   */
  log: Logger

  /**
   * Redis para se conectar na fila
   */
  redis: Redis

  /**
   * Banco de dados do flows
   */
  flowsDb: FlowsKyselyDb

  /**
   * Banco de dados do CRM
   */
  crmDb: CrmKyselyDb

  /**
   * Instância do medicus para health check
   */
  medicus: AvvioMedicus<FlowWorkers>

  /**
   * Banco de dados de eventos
   */
  eventsDb: EventsKyselyDb
}
