import type { HermesKyselyDb, WhatsAppInstances } from '@clickmax/models/hermes'
import { httpErrors } from '@fastify/sensible'
import type { Redis } from 'ioredis'
import { type QueryExecutorProvider, type Selectable, sql } from 'kysely'
import urlJoin from 'url-join'
import { hermesRegisterWhatsappInstanceHandler } from '../../events/listeners/register-instance.js'
import { type ConfigurationSchema, WhatsappHooks } from '../../index.js'
import { phoneToE164 } from '../../util/phone.js'
import type { HermesLogger } from '../../util/types.js'
import { isHttps } from '../../util/webhooks.js'
import type { ZApiQrCodeSchema } from './models.js'
import { setZApiWebhook, zapiRequester } from './zapi.js'

export class WhatsappService {
  constructor(
    private readonly config: ConfigurationSchema,
    private readonly hermesDb: HermesKyselyDb,
    private readonly redis: Redis,
  ) {}

  async listPrivateWhatsAppInstance(ownerId: string) {
    return this.hermesDb
      .selectFrom('WhatsAppInstances')
      .selectAll()
      .where('ownerId', '=', ownerId)
      .where('finalizedAt', 'is', null)
      .execute()
  }

  async getFreeWhatsAppInstance(ownerId: string, trx: QueryExecutorProvider = this.hermesDb) {
    const now = new Date()

    const result = await sql<Selectable<WhatsAppInstances>> /* sql */`
      WITH selected_instance AS (
        SELECT "WhatsAppInstances".*
        FROM "WhatsAppInstances"
        WHERE "WhatsAppInstances"."owner_id" = ${ownerId}
          AND "WhatsAppInstances"."finalized_at" IS NULL
          AND (
            "WhatsAppInstances"."last_token_at" IS NULL
            OR "WhatsAppInstances"."last_token_for" = ${ownerId}
            OR "WhatsAppInstances"."last_token_at" < ${new Date(now.getTime() - 21_000)}
          )
          AND NOT EXISTS (
            SELECT 1
            FROM "WhatsAppInstanceAllocations"
            WHERE "WhatsAppInstanceAllocations"."instance_id" = "WhatsAppInstances"."id"
              AND "WhatsAppInstanceAllocations"."finalized_at" IS NULL
          )
        ORDER BY "WhatsAppInstances"."owner_id" ASC NULLS LAST
        LIMIT 1
        FOR UPDATE SKIP LOCKED
      )
      UPDATE "WhatsAppInstances"
      SET "last_token_for" = ${ownerId}, "last_token_at" = ${now}
      FROM selected_instance
      WHERE "WhatsAppInstances"."id" = selected_instance."id"
      RETURNING "WhatsAppInstances".*
    `.execute(trx)

    return result.rows[0]
  }

  async getAllocatedWhatsAppInstances(ownerId: string) {
    return this.hermesDb
      .selectFrom('WhatsAppInstanceAllocations')
      .select([
        'WhatsAppInstanceAllocations.id',
        'WhatsAppInstanceAllocations.phoneNumber',
        'WhatsAppInstanceAllocations.disconnectOnIdle',
        'WhatsAppInstanceAllocations.maxCalls',
        'WhatsAppInstanceAllocations.defaultGroupParticipantPhoneNumber',
        'WhatsAppInstanceAllocations.ownerId',
        'WhatsAppInstanceAllocations.instanceId',
        'WhatsAppInstanceAllocations.createdAt',
        'WhatsAppInstanceAllocations.updatedAt',
        'WhatsAppInstanceAllocations.finalizedAt',
      ])
      .where('WhatsAppInstanceAllocations.ownerId', '=', ownerId)
      .where('WhatsAppInstanceAllocations.finalizedAt', 'is', null)
      .innerJoin('WhatsAppInstances', (join) =>
        join.onRef('WhatsAppInstances.id', '=', 'WhatsAppInstanceAllocations.instanceId'),
      )
      .where('WhatsAppInstances.ownerId', '=', ownerId)
      .execute()
  }

  /**
   * Em ambientes de teste, será fornecido um número de telefone já conectado, portanto este método
   * vai resultar em um erro de conflito em quase todos os testes de CI.
   */
  async getWhatsAppInstanceQrCode(
    type: ZApiQrCodeSchema,
    ownerId: string,
    log: HermesLogger | null,
    phone?: string,
    baseUrl: string | false = this.config.VITE_HERMES_API_BASE_URL,
  ) {
    if (phone) {
      phone = phoneToE164(phone) || phone

      const alreadyAllocated = await this.hermesDb
        .selectFrom('WhatsAppInstanceAllocations')
        .select('id')
        .where('ownerId', '=', ownerId)
        .where('phoneNumber', '=', phone)
        .where('finalizedAt', 'is', null)
        .executeTakeFirst()

      if (alreadyAllocated) {
        throw httpErrors.conflict('Phone is already connected')
      }
    }

    return this.hermesDb.transaction().execute(async (trx) => {
      const instance = await this.getFreeWhatsAppInstance(ownerId, trx)

      if (!instance) {
        throw httpErrors.serviceUnavailable('No idle instance available, try waiting a few seconds')
      }

      // Define o webhook de connected aqui para poder assinalar um ownerId em uma
      // instancia, mesmo quando essa instancia é publica e não tem seu próprio ownerId.
      if (isHttps(baseUrl)) {
        // Manda em sequencia pois a Z-Api buga se for paralelamente
        for (const hook of WhatsappHooks.zapiHookGroups) {
          if (hook.mode === 'pre') {
            await setZApiWebhook(
              instance,
              hook.zapiUrl,
              urlJoin(baseUrl, hook.clickmaxUrl, encodeURIComponent(ownerId)),
              log,
            )
          }
        }
      }

      switch (type) {
        case 'phone': {
          if (!phone) {
            throw httpErrors.badRequest('Phone is required when type is phone')
          }

          const response = await zapiRequester<{ code: string; connected?: boolean }>({
            method: 'GET',
            url: `/phone-code/${phone}`,
            instance,
          })

          if (response.data.connected) {
            throw httpErrors.conflict('Phone is already connected')
          }

          return response.data.code
        }

        case 'base64':
        case 'bytes': {
          const response = await zapiRequester<{ value: string; connected?: boolean }>({
            method: 'GET',
            url: type === 'base64' ? '/qr-code/image' : '/qr-code',
            instance,
          })

          if (response.data.connected) {
            throw httpErrors.conflict('Phone is already connected')
          }

          return response.data.value
        }

        default:
          throw httpErrors.badRequest('Invalid type')
      }
    })
  }

  /**
   * rota de ativaçao para registrar uma isntancia free
   * para clientes com plano business
   */
  async registerWhatsappBusinessPlan(ownerId: string, logger: HermesLogger | null) {
    const userAccess = await this.redis.get(`{clickmax-accounts}:user:${ownerId}`)
    const access = userAccess
      ? JSON.parse(userAccess).access
      : {
          legacy: true,
        }

    if (access.mainPlanType !== 'business') {
      throw httpErrors.forbidden('You need to have a business plan to register a WhatsApp instance')
    }

    const instance = await this.hermesDb
      .selectFrom('WhatsAppInstances')
      .select('id')
      .where('ownerId', '=', ownerId)
      .where('finalizedAt', 'is', null)
      .executeTakeFirst()

    if (!instance) {
      // Se não tiver instance, vamos criar uma instancia de WhatsApp
      await hermesRegisterWhatsappInstanceHandler(
        {
          hermesDb: this.hermesDb,
          config: this.config,
          logger,
          // eventsDb,apiDb,emailService  is not used in this context
          eventsDb: null!,
          apiDb: null!,
          emailService: null!,
        },
        {
          ownerId,
        },
      )
    }

    return true
  }
}
