import { ClickmaxEnvSchema, HttpSchema } from '@clickmax/envs'
import { type Static, Type } from '@sinclair/typebox'
import type { DefaultJobOptions } from 'bullmq'

export type ConfigurationSchema = Static<typeof ConfigurationSchema>
export const ConfigurationSchema = Type.Object({
  // Ambiente de execução
  CLICKMAX_ENV: ClickmaxEnvSchema,

  // Quantos jobs de execução de steps podem ser executados simultaneamente
  // FIXME: Implementar sistema robusto de controle de rate limit para poder aumentar
  // a quantia de jobs simultâneos e a soma de jobs não estourar o rate limit
  CLICKMAX_PAYMENTS_JOB_CONCURRENCY: Type.Number({ minimum: 1, default: 5 }),

  // Base URL para os webhooks do Payments
  // CLICKMAX_PAYMENTS_WEBHOOKS_BASE_URL: Type.String({ pattern: /^https?:\/\//.source }),

  // Base URL para os webhooks do Hermes
  VITE_HERMES_API_BASE_URL: HttpSchema,

  // Namespace para as chaves do redis
  CLICKMAX_REDIS_PAYMENTS_NAMESPACE: Type.String({ default: '{clickmax-payments}', minLength: 5 }),

  // Tokens para autenticação interna
  CLICKMAX_INTERNAL_SECRET: Type.String({ minLength: 3 }),
  CLICKMAX_INTERNAL_HEADER: Type.String({ pattern: /^[a-z]{3,}$/gm.source }),
  CLICKMAX_INTERNAL_HEADER_OID: Type.String({ pattern: /^[a-z]{4,}$/gm.source }),
})

export const DEFAULT_JOB_OPTIONS: DefaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 1000,
  },
  removeOnComplete: {
    count: 10000,
  },
  removeOnFail: {
    count: 30000,
  },
}
