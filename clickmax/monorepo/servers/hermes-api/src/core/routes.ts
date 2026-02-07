import { tp } from '@clickmax/api-utils'
import { ExtraLeadIdsRecordSchema } from '@clickmax/hermes-core'
import { Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import { emailRoutes } from './routes/email.js'
import { messagesRoutes } from './routes/messages.js'
import { metricsRoutes } from './routes/metrics.js'
import { telegramRoutes } from './routes/telegram.js'
import { whatsappRoutes } from './routes/whatsapp.js'

export const coreRoutes = tp(async (scope) => {
  await scope.register(messagesRoutes)
  await scope.register(whatsappRoutes)
  await scope.register(emailRoutes)
  await scope.register(telegramRoutes)
  await scope.register(metricsRoutes)

  scope.post(
    '/messages/:messageId/send',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dispatcher'],
        params: Type.Object({ messageId: Uuid }),
        body: Type.Object({
          extraListIds: Type.Array(Uuid, { default: [] }),
          extraLeadIds: ExtraLeadIdsRecordSchema,
        }),
        operationId: 'sendMessage',
        response: {
          '2xx': Type.Boolean({
            description: 'true se a mensagem foi enviada imediatamente, false se foi agendada',
          }),
        },
      },
    },
    async function (req) {
      const message = await this.coreServices.messages.getMessageById(
        req.params.messageId,
        req.session.user.id,
      )

      // Isso lança um erro caso a mensagem não seja válida
      await this.coreServices.messages.isValidMessageToSend(message)

      return this.messageDispatcher.sendMessage(
        message,
        req.body.extraListIds,
        req.body.extraLeadIds,
      )
    },
  )

  scope.post(
    '/messages/:messageId/deschedule',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Dispatcher'],
        params: Type.Object({ messageId: Uuid }),
        operationId: 'descheduleMessage',
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (req) {
      const message = await this.hermesDb
        .selectFrom('Messages')
        .select(['scheduledJobId', 'id'])
        .where('ownerId', '=', req.session.user.id)
        .where('id', '=', req.params.messageId)
        .executeTakeFirstOrThrow()

      await this.messageDispatcher.descheduleMessage(message)

      return true
    },
  )
})
