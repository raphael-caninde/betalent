import { listener } from '@clickmax/base-events'
import { HermesWhatsappUnregisterInstanceV1 } from '@clickmax/hermes-events'
import { clearMessageQueueZApiInstance, zapiRequester } from '../../providers/whatsapp/zapi.js'
import type { HermesEventDispatcherContext } from '../dispatcher.js'

export const HermesUnRegisterWhatsappInstanceListener = listener(
  HermesWhatsappUnregisterInstanceV1,
  hermesUnregisterWhatsappInstanceHandler,
)

export async function hermesUnregisterWhatsappInstanceHandler(
  context: HermesEventDispatcherContext,
  dto: {
    ownerId: string
  },
) {
  const instance = await context.hermesDb
    .selectFrom('WhatsAppInstances')
    .selectAll()
    .where('ownerId', '=', dto.ownerId)
    // TODO: Buscar uma instancia correta, e não a mais recente
    //  https://github.com/bilhon-technologies/clickmax-hermes/pull/142/files#r1741074687
    .orderBy('createdAt', 'desc')
    .executeTakeFirstOrThrow()

  await context.hermesDb.transaction().execute(async (trx) => {
    await trx.deleteFrom('WhatsAppInstances').where('id', '=', instance.id).execute()

    // Limpa a fila de mensagens
    await clearMessageQueueZApiInstance(instance, context.logger)

    // Remove instancia na z-api
    try {
      await zapiRequester<{
        id: string
        token: string
      }>({
        method: 'POST',
        url: '/integrator/on-demand/cancel',
        headers: {
          authorization: `Bearer ${context.config.CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN}`,
          'Content-Type': 'application/json',
        },
        instance,
      })
    } catch (err) {
      context.logger?.error(err, 'Failed to register instance')
      throw err
    }
  })

  context.logger?.info(
    {
      instanceId: instance.id,
      instanceZid: instance.instanceZid,
      ownerId: dto.ownerId,
    },
    'Instance unregistered',
  )

  return
}
