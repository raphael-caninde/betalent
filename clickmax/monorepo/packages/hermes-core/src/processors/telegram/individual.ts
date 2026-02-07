import { StreamUtils } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import { httpErrors } from '@fastify/sensible'
import { UnrecoverableError } from 'bullmq'
import { Bot } from 'grammy'
import { jsonArrayFrom } from 'kysely/helpers/postgres'
import stringTemplate from 'string-template'
import type { ProcessorContext } from '../../queue/context.js'
import type { MessageParamsSchema } from '../../queue/models.js'
import { indexById } from '../../util/array.js'
import {
  InstanceTarget,
  setFailedMessageInstance,
  setSentMessageInstance,
} from '../../util/messages.js'

export async function processTelegramIndividualMessage(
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
  if (!message.telegramBotId) {
    throw new UnrecoverableError('telegramBotId is required when sending telegram messages.')
  }

  const [telegramInstance, instanceStreamCount] = await Promise.all([
    context.hermesDb
      .selectFrom('TelegramBot')
      .select('TelegramBot.token')
      .where('id', '=', message.telegramBotId)
      .where('ownerId', '=', message.ownerId)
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
    .where('MessageInstances.messageId', '=', data.messageId)
    .where('status', '=', 'queued')
    // apenas as instancias que podem falar com este bot
    .leftJoin('TelegramBotLead', (eb) =>
      eb
        .onRef('TelegramBotLead.leadId', '=', 'MessageInstances.leadId')
        .on('TelegramBotLead.botId', '=', message.telegramBotId),
    )
    .select(['MessageInstances.leadId', 'MessageInstances.id', 'TelegramBotLead.botId'])
    .stream()

  const botInstance = new Bot(telegramInstance.token)

  for await (const instances of StreamUtils.batch(
    instanceStream,
    CMConstants.Db.getBatchColumnsInsert(8),
  )) {
    const leads = await indexById(
      context.crmDb
        .selectFrom('Leads')
        .select(['id', 'name', 'telegramId', 'email'])
        .where(
          'id',
          'in',
          instances.map((m) => m.leadId),
        )
        .where('telegramId', 'is not', null)
        .execute(),
    )

    for (const instance of instances) {
      const lead = leads[instance.leadId]

      if (!lead) {
        context.log.warn({ message, instance }, 'Lead not found')
        continue
      }

      // Caso raro em que em uma mensagem de lead o lead não tenha telegramId
      if (!instance.botId) {
        const error: any = new Error('Lead can not receive telegram messages')
        error.msg = message
        error.instance = instance

        context.log.error(error)

        await setFailedMessageInstance(
          context.hermesDb,
          error,
          InstanceTarget.SINGLE,
          instance.id,
          lead.telegramId!,
          null,
        )
      }

      let lastContentSentId: string | null = null

      for (const content of message.contents) {
        // os retornos de envios de mensagens do telegram são diferentes
        // dependendo do tipo de conteúdo porem todos vao conter o message_id
        let res: { message_id: number }

        try {
          switch (content.format) {
            case 'text':
              res = await botInstance.api.sendMessage(
                lead.telegramId!,
                stringTemplate(content.content, {
                  name: lead.name || '',
                  email: lead.email || '',
                }),
              )
              break
            case 'audio':
              res = await botInstance.api.sendAudio(lead.telegramId!, content.content)
              break
            case 'image':
              res = await botInstance.api.sendPhoto(lead.telegramId!, content.content)
              break
            case 'video':
              res = await botInstance.api.sendVideo(lead.telegramId!, content.content)
              break
            case 'file':
              res = await botInstance.api.sendDocument(lead.telegramId!, content.content)
              break
            case 'gif': {
              res = await botInstance.api.sendAnimation(lead.telegramId!, content.content)
              break
            }
            default: {
              throw new UnrecoverableError('Invalid content format')
            }
          }

          lastContentSentId = res.message_id.toString()
        } catch (error) {
          context.log.error(error, 'Failed to send message')

          // Marca a mensagem como falha e sai da execução
          await setFailedMessageInstance(
            context.hermesDb,
            error,
            InstanceTarget.SINGLE,
            instance.id,
            lead.telegramId!,
            lastContentSentId,
          )

          throw httpErrors.badGateway('Failed to send message')
        }
      }

      // marca a mensagem como enviadas
      await setSentMessageInstance(
        context.hermesDb,
        instance.id,
        lead.telegramId!,
        lastContentSentId!,
      )

      await context.updateProgress((x) => x + 1 / Number(instanceStreamCount.count))
    }
  }

  return true
}
