import { tp } from '@clickmax/api-utils'
import {
  CreateSenderSignatureSchema,
  DNSPostmarkDomainValuesSchema,
  EmailBounceWebhookBodySchema,
  EmailClickWebhookBodySchema,
  EmailDeliveryWebhookBodySchema,
  EmailHooks,
  EmailMetricsSchema,
  EmailOpenWebhookBodySchema,
  ListDomainsSchema,
  ListSenderSignatureSchema,
  PostmarkDomainSchema,
  PreviewEmailMessageSchema,
  RegisterDomainSchema,
  SafeEmailSenderSignaturesSchema,
} from '@clickmax/hermes-core'
import { HermesSendTemplateEmailV1 } from '@clickmax/hermes-events'
import { PaginateOutputSchema, TRef, Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const emailRoutes = tp(async (scope) => {
  scope.addSchema(CreateSenderSignatureSchema)
  scope.addSchema(DNSPostmarkDomainValuesSchema)
  scope.addSchema(EmailMetricsSchema)
  scope.addSchema(PostmarkDomainSchema)
  scope.addSchema(RegisterDomainSchema)
  scope.addSchema(SafeEmailSenderSignaturesSchema)

  scope.post(
    '/email-stream/domains',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'registerDomain',
        body: TRef(RegisterDomainSchema),
        response: { '2xx': TRef(DNSPostmarkDomainValuesSchema) },
      },
    },
    async function (req) {
      return await this.coreServices.email.registerPostmarkDomain(
        req.body,
        req.session.user.id,
        req.log,
      )
    },
  )

  scope.delete(
    '/email-stream/domains/:domainId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'unregisterDomain',
        params: Type.Object({ domainId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.coreServices.email.unregisterPostmarkDomain(
        req.params.domainId,
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/email-stream/domains/:domainId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'getPostmarkDomainById',
        params: Type.Object({ domainId: Uuid }),
        response: { '2xx': TRef(PostmarkDomainSchema) },
      },
    },
    async function (req) {
      return await this.coreServices.email.getPostmarkDomainById(
        req.params.domainId,
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/email-stream/domains',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'listPostmarkDomains',
        querystring: ListDomainsSchema,
        response: {
          '2xx': PaginateOutputSchema(TRef(PostmarkDomainSchema)),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.listPostmarkDomains(req.query, req.session.user.id)
    },
  )

  scope.get(
    '/email-stream/domains/:domainId/dns',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'getDnsDomainValues',
        params: Type.Object({ domainId: Uuid }),
        response: {
          '2xx': TRef(DNSPostmarkDomainValuesSchema),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.getDnsPostmarkDomainValues(
        req.params.domainId,
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/email-stream/domains/:domainId/verify',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'verifyDomain',
        params: Type.Object({ domainId: Uuid }),
        response: {
          '2xx': Type.Object({
            dkim: Type.Boolean(),
            returnPath: Type.Boolean(),
          }),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.verifyDomain(req.params.domainId, req.session.user.id)
    },
  )

  scope.post(
    '/email-stream/sender-signatures',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'createSenderSignature',
        body: TRef(CreateSenderSignatureSchema),
        response: {
          '2xx': TRef(SafeEmailSenderSignaturesSchema),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.createSenderSignature(req.body, req.session.user.id)
    },
  )

  scope.delete(
    '/email-stream/sender-signatures/:signatureId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'deleteSenderSignature',
        params: Type.Object({ signatureId: Uuid }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.deleteSenderSignature(
        req.params.signatureId,
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/email-stream/sender-signatures/:signatureId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'getSenderSignatureById',
        params: Type.Object({ signatureId: Uuid }),
        response: {
          '2xx': TRef(SafeEmailSenderSignaturesSchema),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.getSenderSignatureById(
        req.params.signatureId,
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/email-stream/sender-signatures',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'listSenderSignatures',
        querystring: ListSenderSignatureSchema,
        response: {
          '2xx': PaginateOutputSchema(TRef(SafeEmailSenderSignaturesSchema)),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.listSenderSignatures(req.query, req.session.user.id)
    },
  )

  scope.get(
    '/email-stream/sender-signatures/:signatureId/verify',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'verifySenderSignature',
        params: Type.Object({ signatureId: Uuid }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.verifySenderSignatureConfirmation(
        req.params.signatureId,
        req.session.user.id,
      )
    },
  )

  scope.post(
    `${EmailHooks.emailDelivery}`,
    {
      schema: {
        hide: true,
        body: EmailDeliveryWebhookBodySchema,
      },
    },
    async function (req) {
      return await this.coreServices.hooks.email.handleDeliveryEmailEvent(req.body, req.log)
    },
  )

  scope.post(
    `${EmailHooks.emailBounce}`,
    {
      schema: {
        hide: true,
        body: EmailBounceWebhookBodySchema,
      },
    },
    async function (req) {
      return await this.coreServices.hooks.email.handleBounceEmailEvent(req.body, req.log)
    },
  )

  scope.post(
    `${EmailHooks.emailOpen}`,
    {
      schema: {
        hide: true,
        body: EmailOpenWebhookBodySchema,
      },
    },
    async function (req) {
      return await this.coreServices.hooks.email.handleOpenEmailEvent(req.body, req.log)
    },
  )

  scope.post(
    `${EmailHooks.emailClick}`,
    {
      schema: {
        hide: true,
        body: EmailClickWebhookBodySchema,
      },
    },
    async function (req) {
      return await this.coreServices.hooks.email.handleClickEmailEvent(req.body)
    },
  )

  // TODO FIXME: endpoint temporário para envio de emails do system
  // refatorar usando os workers e os models do pkg/core
  scope.post(
    '/email-stream/clickmax/individual-template',
    {
      onRequest: scope.authorize,
      schema: {
        deprecated: true,
        tags: ['EmailStream'],
        operationId: 'sendClickMaxIndividualTemplateMessage',
        body: HermesSendTemplateEmailV1,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.coreServices.email.sendTemplateEmail(req.body)
    },
  )

  scope.get(
    '/email-stream/metrics',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['EmailStream'],
        operationId: 'getEmailMetrics',
        response: {
          '2xx': TRef(EmailMetricsSchema),
        },
      },
    },
    async function (req) {
      return await this.coreServices.email.getEmailMetrics(req.session.user.id)
    },
  )

  scope.post(
    '/email-stream/clickmax/send-test',
    {
      schema: {
        tags: ['EmailStream'],
        operationId: 'previewEmailMessage',
        body: PreviewEmailMessageSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.coreServices.email.previewEmailMessage(
        req.body,
        req.session.user.id,
        req.log,
      )
    },
  )
})
