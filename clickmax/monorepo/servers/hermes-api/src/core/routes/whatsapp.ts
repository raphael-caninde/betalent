import { tp } from '@clickmax/api-utils'
import {
  RegisterWhatsAppInstanceSchema,
  SafeWhatsAppInstancesSchema,
  WhatsappHooks,
  ZApiConnectedWebhookBodySchema,
  // ZApiMessageReceivedWebhookBodySchema,
  ZApiMessageStatusWebhookBodySchema,
  ZApiQrCodeSchema,
} from '@clickmax/hermes-core'
import { TelephoneSchema, Uuid } from '@clickmax/models/base'
import { WhatsAppInstanceAllocationsSchema } from '@clickmax/models/hermes'
import { Type } from '@sinclair/typebox'

export const whatsappRoutes = tp(async (scope) => {
  scope.addSchema(RegisterWhatsAppInstanceSchema)

  scope.post(
    '/whatsapp/instances/business/register',
    {
      schema: {
        tags: ['WhatsApp'],
        operationId: 'registerWhatsappBusinessPlan',
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return this.coreServices.whatsapp.registerWhatsappBusinessPlan(req.session.user.id, req.log)
    },
  )

  scope.get(
    '/whatsapp/instances/private',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['WhatsApp'],
        operationId: 'listPrivateWhatsAppInstance',
        response: { '2xx': Type.Array(SafeWhatsAppInstancesSchema) },
      },
    },
    async function (req) {
      return this.coreServices.whatsapp.listPrivateWhatsAppInstance(req.session.user.id)
    },
  )

  scope.get(
    '/whatsapp/instances/qrcode',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['WhatsApp'],
        operationId: 'getWhatsAppInstanceQrCode',
        querystring: Type.Object({
          type: ZApiQrCodeSchema,
          phone: Type.Optional(TelephoneSchema),
        }),
        response: { '2xx': Type.String() },
      },
    },
    async function (req) {
      return this.coreServices.whatsapp.getWhatsAppInstanceQrCode(
        req.query.type,
        req.session.user.id,
        req.log,
        req.query.phone,
        undefined /* baseUrl */,
      )
    },
  )

  scope.get(
    '/whatsapp/instances/allocated',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['WhatsApp'],
        operationId: 'getAllocatedWhatsAppInstances',
        response: { '2xx': Type.Array(WhatsAppInstanceAllocationsSchema) },
      },
    },
    async function (req) {
      return this.coreServices.whatsapp.getAllocatedWhatsAppInstances(req.session.user.id)
    },
  )

  scope.post(
    `${WhatsappHooks.whatsAppConnected}/:ownerId`,
    {
      schema: {
        hide: true,
        body: ZApiConnectedWebhookBodySchema,
        params: Type.Object({ ownerId: Uuid }),
      },
    },
    async function (req) {
      return this.coreServices.hooks.whatsapp.handleConnected(
        req.body,
        req.params.ownerId,
        req.log,
        this.dispatcher,
        undefined /* baseUrl */,
      )
    },
  )

  scope.post(
    `${WhatsappHooks.whatsAppDisconnected}/:allocationId`,
    {
      schema: {
        hide: true,
        params: Type.Object({ allocationId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      this.log.info(
        {
          body: req.body,
          query: req.query,
        },
        'Instance disconnected',
      )

      return this.coreServices.hooks.whatsapp.handleDisconnected(
        req.params.allocationId,
        req.log,
        this.dispatcher,
        undefined /* baseUrl */,
      )
    },
  )

  scope.post(
    `${WhatsappHooks.whatsAppMessageStatus}/:allocationId`,
    {
      schema: {
        hide: true,
        body: ZApiMessageStatusWebhookBodySchema,
        params: Type.Object({ allocationId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return this.coreServices.hooks.whatsapp.handleMessageStatus(req.body)
    },
  )

  scope.post(
    `${WhatsappHooks.whatsAppMessageReceived}/:allocationId`,
    {
      schema: {
        hide: true,
        // body: ZApiMessageReceivedWebhookBodySchema,
        params: Type.Object({ allocationId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return this.coreServices.hooks.whatsapp.handleMessageReceived(
        req.body as any,
        req.params.allocationId,
        req.log,
      )
    },
  )
})
