import type { WhatsAppInstances } from '@clickmax/models/hermes'
import { httpErrors } from '@fastify/sensible'
import axios, { type AxiosRequestConfig } from 'axios'
import { t } from 'try'
import type { HermesLogger } from '../../util/types.js'
export interface ZApiOptions extends AxiosRequestConfig {
  instance: ZApiInstance
}

export type ZApiInstance = Pick<WhatsAppInstances, 'instanceZid' | 'credentials'>

/**
 * Faz uma request para a Z-API.
 */
export function zapiRequester<T>({ instance, ...options }: ZApiOptions) {
  return axios.request<T>({
    validateStatus: (s) => [200, 204].includes(s),
    baseURL: `https://api.z-api.io/instances/${instance.instanceZid}/token/${instance.credentials.zApiToken}`,
    ...options,
    headers: {
      'client-token': instance.credentials.zApiSecurityToken,
      ...options.headers,
    },
  })
}

/**
 * Define um webhook na API do Z-API.
 */
export async function setZApiWebhook(
  instance: ZApiInstance,
  zapiUrl: string,
  clickmaxUrl: string,
  log: HermesLogger | null,
) {
  const [ok, error] = await t(
    zapiRequester({
      url: zapiUrl,
      method: 'PUT',
      instance,
      data: { value: clickmaxUrl },
    }),
  )

  if (!ok) {
    //@ts-expect-error - error is defined
    error.instanceId = instance.instanceZid
    log?.error(error, 'Failed to set webhook')
    throw httpErrors.badGateway('Failed to set webhook')
  }
}

/**
 * Desconecta uma instância do Z-API.
 */
export async function disconnectZApiInstance(instance: ZApiInstance, log: HermesLogger | null) {
  // Do not disconnect test instance
  if (instance.instanceZid === process.env.CLICKMAX_HERMES_TEST_ZAPI_INSTANCE_ID) {
    return
  }

  const [ok, error] = await t(
    zapiRequester({
      method: 'GET',
      url: '/disconnect',
      instance: instance,
    }),
  )

  if (!ok) {
    //@ts-expect-error - error is defined
    error.instanceId = instance.instanceZid

    log?.error(error, 'Failed to disconnect instance')
    throw httpErrors.badGateway('Failed to disconnect instance')
  }
}

/**
 * Limpa a fila de mensagens de uma instância do Z-API.
 */
export async function clearMessageQueueZApiInstance(
  instance: ZApiInstance,
  log: HermesLogger | null,
) {
  const [ok, error] = await t(
    zapiRequester({
      method: 'DELETE',
      url: '/queue',
      instance,
    }),
  )

  if (!ok) {
    //@ts-expect-error - error is defined
    error.instanceId = instance.instanceZid

    log?.error(error, 'Failed to clear message queue instance')
    throw httpErrors.badGateway('Failed to clear message queue instance')
  }
}

/**
 * Recupera as mensagens em fila de uma instância do Z-API.
 */
export async function getMessagesQueue(instance: ZApiInstance, log: HermesLogger | null) {
  const [ok, error, res] = await t(
    zapiRequester<{ MessageId: string }[]>({
      method: 'GET',
      url: '/queue',
      instance: instance,
    }),
  )

  if (!ok) {
    ;(error as any).instanceId = instance.instanceZid

    log?.error(error, 'Failed to get queue messages')
    throw httpErrors.badGateway('Failed to get instance queue messages')
  }

  return res.data
}

/**
 * Recupera a quantidade de mensagens em fila de uma instância do Z-API.
 */
export async function getMessagesQueueCount(
  instance: ZApiInstance,
  log: HermesLogger | null,
): Promise<number> {
  const [ok, error, response] = await t(
    zapiRequester<{ count: number }>({
      method: 'GET',
      url: '/queue/count',
      instance: instance,
    }),
  )

  if (!ok) {
    //@ts-expect-error - error is defined
    error.instanceId = instance.instanceZid
    log?.error(error, 'Failed to get queue messages count')
    throw httpErrors.badGateway('Failed to get instance queue messages count')
  }

  if (!('count' in response.data) || typeof response.data.count !== 'number') {
    log?.error(response.data, 'Failed to get queue messages count')
    throw httpErrors.badGateway('Failed to get instance queue messages count')
  }

  return response.data.count
}
