import { InternalHeadersSchema } from '@clickmax/auth'
import { HttpSchema } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'
import type { DefaultJobOptions } from 'bullmq'

export type ConfigurationSchema = Static<typeof ConfigurationSchema>
export const ConfigurationSchema = Type.Composite([
  Type.Object({
    // Postgres limita em 2**16 inserts, logo para saber o máximo de campos em um
    // único insert que podemos fazer, 2**16/(n campos por insert)-1. 16 é um valor bom
    CLICKMAX_FLOWS_INSTANCES_PER_STEP: Type.Number({ default: 2 ** 16 / 16 - 1, minimum: 1 }),

    // Quantos jobs de execução de steps podem ser executados simultaneamente
    CLICKMAX_FLOWS_JOB_CONCURRENCY: Type.Number({ minimum: 1, default: 2 ** 8 }),

    // Namespace para as chaves do redis
    CLICKMAX_REDIS_FLOWS_NAMESPACE: Type.String({ default: '{clickmax-flows}', minLength: 5 }),
    // Namespace para os eventos, deve sempre ser o mesmo, menos nos testes onde
    // podemos usar um namespace diferente
    CLICKMAX_FLOWS_EVENTS_NAMESPACE: Type.String({ default: 'flows', minLength: 5 }),

    // URL base para as chamadas de API
    CLICKMAX_FLOWS_API_BASE_URL: HttpSchema,
    CLICKMAX_HERMES_API_BASE_URL: HttpSchema,

    // Delays para detecção de eventos nos triggers
    CLICKMAX_EVENTS_NORMAL_DELAY: Type.Number({ minimum: 125, default: 60 * 1000 }),
    CLICKMAX_EVENTS_REALTIME_DELAY: Type.Number({ minimum: 125, default: 1 * 1000 }),
  }),

  InternalHeadersSchema,
])

export const DEFAULT_JOB_OPTIONS: DefaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 10000,
  },
  removeOnComplete: {
    count: 10000,
  },
  removeOnFail: {
    count: 30000,
  },
}

export const INSTANCES_QUEUE_NAME = 'flow.instances'

export const SCHEDULER_QUEUE_NAME = 'flow.scheduler'

// o apps/api usa desta maneira, não colocar um trailing slash no final
/** Url de resumo de uma instancia */
export const RESUME_URL_PATH = 'engine/instances/resume'
