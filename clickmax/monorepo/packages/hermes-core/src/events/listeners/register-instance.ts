import { randomUUID } from 'node:crypto'
import { listener } from '@clickmax/base-events'
import { HermesWhatsappRegisterInstanceV1 } from '@clickmax/hermes-events'
import axios from 'axios'
import { t } from 'try'
import { zapiRequester } from '../../providers/whatsapp/zapi.js'
import { prefixWithEnv } from '../../util/string.js'
import type { HermesEventDispatcherContext } from '../dispatcher.js'

export const HermesRegisterWhatsappInstanceListener = listener(
  HermesWhatsappRegisterInstanceV1,
  hermesRegisterWhatsappInstanceHandler,
)

export async function hermesRegisterWhatsappInstanceHandler(
  context: HermesEventDispatcherContext,
  dto: {
    ownerId: string
  },
) {
  const instanceId = randomUUID()

  // registra uma nova instancia no Z-API (trial 2 dias)
  const register = await t(
    axios.post<{
      id: string
      token: string
    }>(
      'https://api.z-api.io/instances/integrator/on-demand',
      {
        name: prefixWithEnv(context.config.CLICKMAX_ENV, instanceId),
      },
      {
        headers: {
          authorization: `Bearer ${context.config.CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN}`,
        },
      },
    ),
  )

  if (!register.ok) {
    context.logger?.error(register.error, 'Failed to register instance')
    throw new Error('Failed to register instance')
  }

  // assinar por 30 dias no z-api
  // nao podemos assinar um instancia em teste
  // ao assinar mesmo cancelando a instancia, sera cobrado 30 dias
  if (context.config.CLICKMAX_ENV !== 'test') {
    try {
      await zapiRequester({
        method: 'POST',
        url: '/integrator/on-demand/subscription',
        headers: {
          'content-type': 'application/json; charset=utf-8',
          authorization: `Bearer ${context.config.CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN}`,
        },
        instance: {
          instanceZid: register.value.data.id,
          credentials: {
            zApiToken: register.value.data.token,
            zApiSecurityToken: context.config.CLICKMAX_HERMES_ZAPI_SECURITY_TOKEN,
          },
        },
      })

      // cancelar instancia
      // se a subscription falhar, cancelamos a instancia pois ainda esta no trial
      // caso o cancelamento falhe, apos o trial de 2 dias, a instancia sera excluída
      // https://developer.z-api.io/partner/introduction
    } catch (subscriptionError) {
      try {
        await zapiRequester<{
          id: string
          token: string
        }>({
          method: 'POST',
          url: '/integrator/on-demand/cancel',
          headers: {
            'content-type': 'application/json; charset=utf-8',
            authorization: `Bearer ${context.config.CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN}`,
          },
          instance: {
            instanceZid: register.value.data.id,
            credentials: {
              zApiToken: register.value.data.token,
              zApiSecurityToken: context.config.CLICKMAX_HERMES_ZAPI_PARTNER_TOKEN,
            },
          },
        })
      } catch {}

      context.logger?.error(subscriptionError, 'Failed to assign instance')
      throw subscriptionError
    }
  }

  await context.hermesDb
    .insertInto('WhatsAppInstances')
    .values({
      id: instanceId,
      instanceZid: register.value.data.id,
      credentials: {
        zApiToken: register.value.data.token,
        zApiSecurityToken: context.config.CLICKMAX_HERMES_ZAPI_SECURITY_TOKEN,
      },
      ownerId: dto.ownerId,
    })
    .execute()

  context.logger?.info(
    {
      instanceId: instanceId,
      instanceZid: register.value.data.id,
      ownerId: dto.ownerId,
    },
    'Instance registered successfully',
  )
}
