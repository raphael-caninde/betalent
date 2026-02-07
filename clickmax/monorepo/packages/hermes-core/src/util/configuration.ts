import { InternalHeadersSchema } from '@clickmax/auth'
import { ClickmaxEnvSchema } from '@clickmax/envs'
import { EmailSchema, HttpSchema } from '@clickmax/models/base/schema'
import { type Static, Type } from '@sinclair/typebox'
import type { DefaultJobOptions } from 'bullmq'

export type ConfigurationSchema = Static<typeof ConfigurationSchema>
export const ConfigurationSchema = Type.Composite([
  Type.Object({
    // Ambiente de execução
    CLICKMAX_ENV: ClickmaxEnvSchema,

    // Quantos jobs de execução de steps podem ser executados simultaneamente
    // FIXME: Implementar sistema robusto de controle de rate limit para poder aumentar
    // a quantia de jobs simultâneos e a soma de jobs não estourar o rate limit
    CLICKMAX_HERMES_JOB_CONCURRENCY: Type.Number({ minimum: 8, default: 8 }),

    // Base URL para os webhooks do Hermes
    VITE_HERMES_API_BASE_URL: HttpSchema,

    // Namespace para as chaves do redis
    CLICKMAX_REDIS_HERMES_NAMESPACE: Type.String({ default: '{clickmax-hermes}', minLength: 5 }),

    // Api token do usuário root do postmark
    CLICKMAX_POSTMARK_ACCOUNT_TOKEN: Type.String(),
    // Api de token do servidor transacional de envios de emails do sistema
    CLICKMAX_POSTMARK_TRANSACTIONAL_SERVER_TOKEN: Type.String(),
    // Domínios válidos para envio de emails pelo sistema
    CLICKMAX_POSTMARK_VALID_DOMAINS: Type.Array(Type.String(), {
      separator: ',',
      default: ['bilhon.tech', 'clickmax.io', 'clickmax.dev'],
    }),

    // Token para autenticação na API do Z-API
    CLICKMAX_HERMES_ZAPI_SECURITY_TOKEN: Type.String(),
    // token para uso nas rotas de partners do Z-API
    CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN: Type.String(),
    // Email de contato padrão para envio de emails
    CLICKMAX_MAIL_FROM_CONTATO: EmailSchema,
  }),

  InternalHeadersSchema,
])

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
