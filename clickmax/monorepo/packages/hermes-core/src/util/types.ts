import type { MessageMode } from '@clickmax/models/hermes'
import type { BulkJobOptions } from 'bullmq'
import type { BaseLogger, Bindings, ChildLoggerOptions } from 'pino'
import type { MessageParamsSchema } from '../queue/models.js'

/**
 * Logger do engine com suporte para child bindings
 */
export interface HermesLogger extends BaseLogger {
  child(bindings: Bindings, options?: ChildLoggerOptions): HermesLogger
}

/**
 * Cria múltiplos jobs de acordo com o mapa de instancias a serem agendadas
 */
export type JobToCreate = {
  name: MessageMode
  data: MessageParamsSchema
  opts: BulkJobOptions
}
