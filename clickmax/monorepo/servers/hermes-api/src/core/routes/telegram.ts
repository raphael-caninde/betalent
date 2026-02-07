import { tp } from '@clickmax/api-utils'
import {
  RegisterTelegramBotSchema,
  SafeTelegramBotSchema,
  TelegramHooks,
  TelegramMessageWebhookParamsSchema,
  TelegramMessageWebhookPayloadSchema,
} from '@clickmax/hermes-core'
import { TRef, Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const telegramRoutes = tp(async (scope) => {
  scope.addSchema(SafeTelegramBotSchema)
  scope.addSchema(RegisterTelegramBotSchema)

  scope.get(
    '/telegram',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Telegram'],
        operationId: 'getTelegramBots',
        response: { '2xx': Type.Array(TRef(SafeTelegramBotSchema)) },
      },
    },
    async function (req) {
      return this.coreServices.telegram.getTelegramBots(req.session.user.id)
    },
  )

  scope.post(
    '/telegram',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Telegram'],
        operationId: 'registerTelegramBot',
        body: TRef(RegisterTelegramBotSchema),
        response: { '2xx': TRef(SafeTelegramBotSchema) },
      },
    },
    async function (req) {
      return this.coreServices.telegram.registerTelegramBot(
        req.body.apiToken,
        req.session.user.id,
        undefined /* baseUrl */,
      )
    },
  )

  scope.get(
    '/telegram/:botId/start-chat-link',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Telegram'],
        operationId: 'getTelegramStartChatLink',
        params: Type.Object({ botId: Uuid }),
        querystring: Type.Object({ leadId: Type.Optional(Uuid) }),
        response: { '2xx': Type.String({ format: 'uri' }) },
      },
    },
    async function (req) {
      return this.coreServices.telegram.getTelegramStartChatLink(
        req.params.botId,
        req.session.user.id,
        req.query.leadId,
      )
    },
  )

  scope.post(
    `${TelegramHooks.hooksUrl}/:botId`,
    {
      schema: {
        hide: true,
        body: TelegramMessageWebhookPayloadSchema,
        params: TelegramMessageWebhookParamsSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.coreServices.hooks.telegram.handle(req.body, req.params.botId, req.log)
    },
  )
})
