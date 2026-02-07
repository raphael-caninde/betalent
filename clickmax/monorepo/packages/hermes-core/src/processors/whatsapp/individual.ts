import { StreamUtils } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import type { MessageFormat } from '@clickmax/models/hermes'
import { httpErrors } from '@fastify/sensible'
import { UnrecoverableError } from 'bullmq'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import stringTemplate from 'string-template'
import { t } from 'try'
import urlJoin from 'url-join'
import { clearMessageQueueZApiInstance, zapiRequester } from '../../providers/whatsapp/zapi.js'
import type { ProcessorContext } from '../../queue/context.js'
import type { MessageParamsSchema } from '../../queue/models.js'
import { indexById } from '../../util/array.js'
import {
  InstanceTarget,
  setFailedMessageInstance,
  setSentMessageInstance,
} from '../../util/messages.js'
import { phoneToE164 } from '../../util/phone.js'

export async function processWhatsappIndividualMessage(
  data: MessageParamsSchema,
  context: ProcessorContext,
) {
  const message = await context.hermesDb
    .selectFrom('Messages')
    .selectAll('Messages')
    .where('id', '=', data.messageId)
    .select((eb) =>
      jsonArrayFrom(
        eb
          .selectFrom('MessageContents')
          .selectAll('MessageContents')
          .whereRef('MessageContents.messageId', '=', 'Messages.id')
          .orderBy('order', 'asc'),
      ).as('contents'),
    )
    .executeTakeFirstOrThrow()

  context.hermesDb.fixInnerSnakeCase(message, 'contents')

  // Isso deveria ter sido validado no CRUD
  if (!message.whatsappInstanceAllocationId) {
    throw new UnrecoverableError(
      'whatsAppInstanceAllocationsId is required when sending whatsapp messages.',
    )
  }

  const [whatsAppInstance, instanceStreamCount] = await Promise.all([
    context.hermesDb
      .selectFrom('WhatsAppInstanceAllocations')
      .innerJoin(
        'WhatsAppInstances',
        'WhatsAppInstances.id',
        'WhatsAppInstanceAllocations.instanceId',
      )
      .select([
        'WhatsAppInstances.instanceZid',
        'WhatsAppInstances.credentials',
        'WhatsAppInstances.ownerId',
      ])
      .where('WhatsAppInstanceAllocations.finalizedAt', 'is', null)
      .where('WhatsAppInstances.finalizedAt', 'is', null)
      .where('WhatsAppInstanceAllocations.id', '=', message.whatsappInstanceAllocationId)
      .executeTakeFirstOrThrow(),

    context.hermesDb
      .selectFrom('MessageInstances')
      .where('messageId', '=', data.messageId)
      .where('status', '=', 'queued')
      .select((eb) => eb.fn.count<number>('id').as('count'))
      .executeTakeFirstOrThrow(),
  ])

  // Isso aqui pode acontecer caso a transaction que enviou a mensagem ainda
  // não tenha sido comitada, mas é um erro que não pode ser recuperado
  if (+instanceStreamCount.count === 0) {
    throw new Error('No message instances found for this message')
  }

  const instanceStream = context.hermesDb
    .selectFrom('MessageInstances')
    .where('messageId', '=', data.messageId)
    .where('status', '=', 'queued')
    .select(['leadId', 'id'])
    .stream()

  let instanceDisconnected = false

  for await (const instances of StreamUtils.batch(
    instanceStream,
    CMConstants.Db.getBatchColumnsInsert(8),
  )) {
    const leads = await indexById(
      context.crmDb
        .selectFrom('Leads')
        .select(['id', 'name', 'telephone', 'email'])
        .where(
          'id',
          'in',
          instances.map((m) => m.leadId),
        )
        .where('telephone', 'is not', null)
        .execute(),
    )

    sending: for (const instance of instances) {
      const lead = leads[instance.leadId]

      if (!lead) {
        context.log?.warn({ message, instance }, 'Lead not found')
        continue
      }

      lead.telephone = phoneToE164(lead.telephone!) || lead.telephone

      let lastContentSentId: string | null = null

      for (let contentIndex = 0; contentIndex < message.contents.length; contentIndex++) {
        const content = message.contents[contentIndex]!

        const buttons: (
          | { id: string; label: string; url: string; type: 'URL' }
          | { id: string; label: string; type: 'REPLY' }
        )[] = []

        if (content.format === 'button') {
          const linkButtons = await context.hermesDb
            .selectFrom('ButtonLink')
            .select(['label', 'browserUrl', 'id'])
            .where('ButtonLink.contentId', '=', content.id)
            .execute()

          for (const linkButton of linkButtons) {
            if (linkButton.browserUrl) {
              buttons.push({
                type: 'URL',
                id: linkButton.id,
                label: linkButton.label,
                url: urlJoin(
                  context.config.VITE_HERMES_API_BASE_URL,
                  CMConstants.Hermes.redirectUrlPath,
                  linkButton.id,
                  instance.id,
                ),
              })
            } else {
              buttons.push({ id: linkButton.id, label: linkButton.label, type: 'REPLY' })
            }
          }
        }

        const { url, data } = getUrlAndData(
          content.format,
          content.content,
          lead,
          content.fileName,
          content.fileExtension,
          buttons!,
        )

        const instanceAllocation = await context.hermesDb
          .selectFrom('WhatsAppInstanceAllocations')
          .select('finalizedAt')
          .where('WhatsAppInstanceAllocations.id', '=', message.whatsappInstanceAllocationId)
          .executeTakeFirstOrThrow()

        // Valida que a instancia não foi finalizada durante um envio
        if (instanceAllocation.finalizedAt) {
          context.log.warn('Instance deallocated by other system, stopping message sending')

          instanceDisconnected = true

          // Mensagem já teve uma parte enviada, marque como falha
          if (contentIndex !== 0) {
            await setFailedMessageInstance(
              context.hermesDb,
              new Error('Instance deallocated in the middle of the process'),
              InstanceTarget.SINGLE,
              instance.id,
              lead.telephone!,
              lastContentSentId,
            )
          }

          break sending
        }

        const [ok, error, res] = await t(
          zapiRequester<{ messageId: string }>({
            method: 'POST',
            url,
            instance: whatsAppInstance,
            data: {
              phone: lead.telephone!,
              // ZApi tem o próprio delay em sua queue interna,
              // logo não precisamos fazer nada
              delayTyping: content.delayTyping,
              delayMessage: content.delayMessage,
              ...data,
            },
          }),
        )

        // Atualiza o ultimo id apenas caso exista
        if (res?.data.messageId) {
          lastContentSentId = res.data.messageId
        }

        if (!ok || !res.data.messageId) {
          context.log.error(error, 'Failed to send message')

          // Marca a mensagem como falha e sai da execução
          await setFailedMessageInstance(
            context.hermesDb,
            error,
            InstanceTarget.SINGLE,
            instance.id,
            lead.telephone!,
            lastContentSentId,
          )

          throw httpErrors.badGateway('Failed to send message')
        }
      }

      // Marca todas as mensagens como enviadas
      await setSentMessageInstance(
        context.hermesDb,
        instance.id,
        lead.telephone!,
        lastContentSentId!,
      )

      await context.updateProgress((x) => x + 1 / Number(instanceStreamCount.count))
    }
  }

  // Já foi desconectada antes
  if (instanceDisconnected) {
    context.log.info('Instance already deallocated, clearing its queue for safety')
    await clearMessageQueueZApiInstance(whatsAppInstance, context.log)
  }

  context.log.info(
    {
      count: instanceStreamCount,
      instanceDisconnected,
    },
    'All messages sent',
  )

  return true
}

function getUrlAndData(
  format: MessageFormat,
  content: string,
  lead: { name: string | null; email: string | null },
  fileName?: string | null,
  fileExtension?: string | null,
  buttons?: (
    | { id: string; label: string; url: string; type: 'URL' }
    | { id: string; label: string; type: 'REPLY' }
  )[],
) {
  switch (format) {
    case 'audio':
      return {
        url: '/send-audio',
        data: { audio: content },
      }
    case 'text':
      return {
        url: '/send-text',
        data: {
          message: stringTemplate(content, {
            name: lead.name || '',
            email: lead.email || '',
          }),
        },
      }
    case 'image':
      return {
        url: '/send-image',
        data: { image: content },
      }
    case 'video':
      return {
        url: '/send-video',
        data: { video: content },
      }
    case 'gif':
      return {
        url: '/send-gif',
        data: { gif: content },
      }
    case 'file': {
      return {
        url: `/send-document/${fileExtension}`,
        data: { document: content, fileName },
      }
    }
    case 'button': {
      return {
        url: '/send-button-actions',
        data: {
          message: stringTemplate(content, {
            name: lead.name || '',
            email: lead.email || '',
          }),
          buttonActions: buttons || [],
        },
      }
    }
    default:
      throw new UnrecoverableError(`Unsupported message format: ${format}`)
  }
}
