import { tp } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import {
  CreateMessageSchema,
  EditMessageSchema,
  EditMessageWithContentsSchema,
  GetMessageEngagementResponse,
  ListMessageSchema,
  MessageWithContentsAndMetricsSchema,
  MessageWithContentsSchema,
  UpsertMessageContentSchema,
} from '@clickmax/hermes-core'
import { PaginateOutputSchema, TRef, Uuid } from '@clickmax/models/base'
import { Sentry } from '@clickmax/sentry'
import { Type } from '@sinclair/typebox'

export const messagesRoutes = tp(async (scope) => {
  scope.addSchema(MessageWithContentsSchema)
  scope.addSchema(MessageWithContentsAndMetricsSchema)
  scope.addSchema(CreateMessageSchema)
  scope.addSchema(EditMessageSchema)
  scope.addSchema(UpsertMessageContentSchema)
  scope.addSchema(EditMessageWithContentsSchema)
  scope.addSchema(GetMessageEngagementResponse)

  scope.get(
    '/messages',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Messages'],
        operationId: 'listMessages',
        querystring: ListMessageSchema,
        response: { '2xx': PaginateOutputSchema(TRef(MessageWithContentsAndMetricsSchema)) },
      },
    },
    async function (req) {
      return this.coreServices.messages.listMessages(req.query, req.session.user.id)
    },
  )

  scope.post(
    '/messages',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Messages'],
        operationId: 'createMessage',
        body: TRef(CreateMessageSchema),
        response: { '2xx': TRef(MessageWithContentsSchema) },
      },
    },
    async function (req) {
      return this.coreServices.messages.createMessage(req.body, req.session.user.id)
    },
  )

  scope.get(
    '/messages/:messageId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Messages'],
        operationId: 'getMessageById',
        params: Type.Object({ messageId: Uuid }),
        response: { '2xx': TRef(MessageWithContentsSchema) },
      },
    },
    async function (req) {
      return this.coreServices.messages.getMessageById(req.params.messageId, req.session.user.id)
    },
  )

  scope.put(
    '/messages/:messageId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Messages'],
        operationId: 'editMessage',
        params: Type.Object({ messageId: Uuid }),
        body: TRef(EditMessageSchema),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return this.coreServices.messages.editMessage(
        req.params.messageId,
        req.body,
        req.session.user.id,
      )
    },
  )

  scope.put(
    '/messages/:messageId/contents',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Messages'],
        operationId: 'editMessageWithContents',
        params: Type.Object({ messageId: Uuid }),
        body: TRef(EditMessageWithContentsSchema),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return this.coreServices.messages.editMessageWithContents(
        req.params.messageId,
        req.body,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/messages/:messageId/content',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Messages'],
        operationId: 'upsertMessageContents',
        params: Type.Object({ messageId: Uuid }),
        body: TRef(UpsertMessageContentSchema),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return this.coreServices.messages.upsertMessageContents(
        req.params.messageId,
        req.body,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/messages/:messageId/clone',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'cloneMessage',
        tags: ['Messages'],
        params: Type.Object({ messageId: Uuid }),
        response: { '2xx': TRef(MessageWithContentsSchema) },
      },
    },
    async function (request) {
      return await this.coreServices.messages.cloneMessage(
        request.params.messageId,
        request.session.user.id,
      )
    },
  )

  scope.delete(
    '/messages/:messageId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'deleteMessage',
        tags: ['Messages'],
        params: Type.Object({ messageId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (request) {
      return await this.coreServices.messages.deleteMessage(
        request.params.messageId,
        request.session.user.id,
      )
    },
  )

  scope.get(
    `${CMConstants.Hermes.redirectUrlPath}/:buttonLinkId/:messageInstanceId`,
    { schema: { hide: true } },
    async function (req, res) {
      try {
        const { buttonLinkId, messageInstanceId } = req.params as Record<string, string>

        if (buttonLinkId && messageInstanceId) {
          const browserUrl = await this.coreServices.messages.clickAndCallButton(
            buttonLinkId,
            messageInstanceId,
            req.log,
          )

          if (browserUrl) {
            return res.redirect(browserUrl)
          }
        }
      } catch (error) {
        Sentry.captureException(error)
      }

      // ensures we always have something to present!
      return res.redirect('https://clickmax.io')
    },
  )

  scope.get(
    '/messages/:messageId/engagement',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Messages'],
        operationId: 'getMessageEngagementById',
        params: Type.Object({ messageId: Uuid }),
        response: { '2xx': TRef(GetMessageEngagementResponse) },
      },
    },
    async function (req) {
      return this.coreServices.messages.getMessageEngagementById(
        req.params.messageId,
        req.session.user.id,
      )
    },
  )
})
