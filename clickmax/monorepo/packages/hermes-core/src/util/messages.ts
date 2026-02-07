import type { HermesKyselyDb } from '@clickmax/models/hermes'

export enum InstanceTarget {
  /** Apenas uma instancia */
  SINGLE = 1,
  /** Todas as instancias com status `queued` */
  QUEUED = 2,
}

/**
 * Marca uma mensagem como falha de envio
 */
export async function setFailedMessageInstance(
  hermesDb: HermesKyselyDb,
  rawError: unknown,
  target: InstanceTarget,
  id: string,
  channel: string | null,
  lastContentSentId: string | null,
) {
  const failedAt = new Date()

  const error =
    typeof rawError === 'object' && rawError !== null
      ? JSON.stringify(rawError, Object.getOwnPropertyNames(rawError))
      : String(rawError)

  return hermesDb
    .updateTable('MessageInstances')
    .set({
      status: 'failed',
      failedAt,
      channel,
      error,
      lastContentSentId,
      sentAt: lastContentSentId ? failedAt : null,
    })
    .$if(target === InstanceTarget.SINGLE, (eb) => {
      return eb.where('id', '=', id)
    })
    .$if(target === InstanceTarget.QUEUED, (eb) => {
      return eb.where('messageId', '=', id).where('status', '=', 'queued')
    })
    .executeTakeFirstOrThrow()
}

/**
 * Marca uma mensagens como enviada
 */
export async function setSentMessageInstance(
  hermesDb: HermesKyselyDb,
  id: string,
  channel: string,
  lastContentSentId: string,
) {
  await hermesDb
    .updateTable('MessageInstances')
    .set('status', 'sent')
    .set('channel', channel)
    .set('sentAt', new Date())
    .set('lastContentSentId', lastContentSentId)
    .set('failedAt', null)
    .set('error', null)
    .where('id', '=', id)
    .execute()
}
