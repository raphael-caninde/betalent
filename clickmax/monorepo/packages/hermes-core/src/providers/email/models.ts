import { DateSchema, EmailSchema, Nullable, PaginateInputSchema, Uuid } from '@clickmax/models/base'
import { EmailFailedStatusSchema, EmailSenderSignaturesSchema } from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'
import type { Message } from 'postmark'

export type RegisterDomainSchema = Static<typeof RegisterDomainSchema>
export const RegisterDomainSchema = Type.Object(
  {
    domainId: Uuid,
    returnPathDomain: Type.Optional(
      Type.String({
        deprecated: true,
        description: 'Value auto generated, this field is not used anymore',
      }),
    ),
  },
  {
    $id: 'RegisterDomainSchema',
  },
)

export interface SendEmailBodySchema {
  serverToken: string
  batch: {
    messageInstanceId: string
    message: Message
  }[]
}

export type EmailSubscriptionChangeWebhookBodySchema = Static<
  typeof EmailSubscriptionChangeWebhookBodySchema
>
export const EmailSubscriptionChangeWebhookBodySchema = Type.Object({
  RecordType: Type.Literal('SubscriptionChange'),
  MessageID: Type.String(),
  ChangedAt: Type.String(),
  SuppressionReason: Type.String(),
})

export type EmailSpamComplaintWebhookBodySchema = Static<typeof EmailSpamComplaintWebhookBodySchema>
export const EmailSpamComplaintWebhookBodySchema = Type.Object({
  RecordType: Type.Literal('SpamComplaint'),
  Type: Type.String(),
  MessageID: Type.String(),
  BouncedAt: Type.String(),
  ReceivedAt: Type.String(),
})

export type EmailBounceWebhookBodySchema = Static<typeof EmailBounceWebhookBodySchema>
export const EmailBounceWebhookBodySchema = Type.Object({
  MessageID: Type.String(),
  Type: Type.String(),
  BouncedAt: Type.String(),
})

export type EmailDeliveryWebhookBodySchema = Static<typeof EmailDeliveryWebhookBodySchema>
export const EmailDeliveryWebhookBodySchema = Type.Object({
  MessageID: Type.String(),
  DeliveredAt: Type.String(),
})

export type EmailOpenWebhookBodySchema = Static<typeof EmailOpenWebhookBodySchema>
export const EmailOpenWebhookBodySchema = Type.Object({
  MessageID: Type.String(),
  ReceivedAt: Type.String(),
})

export type EmailClickWebhookBodySchema = Static<typeof EmailClickWebhookBodySchema>
export const EmailClickWebhookBodySchema = Type.Object({
  RecordType: Type.Literal('Click'),
  MessageID: Type.String(),
  OriginalLink: Type.String(),
  ReceivedAt: Type.String(),
  Recipient: Type.String(),
})

export type PostmarkDomainSchema = Static<typeof PostmarkDomainSchema>
export const PostmarkDomainSchema = Type.Object(
  {
    id: Type.String(),
    name: Type.String(),
    domainName: Type.String(),
    postmarkDomainId: Nullable(Type.Number()),
    postmarkVerified: Type.Boolean(),
    createdAt: DateSchema,
  },
  {
    $id: 'PostmarkDomainSchema',
  },
)

export type DNSPostmarkDomainValuesSchema = Static<typeof DNSPostmarkDomainValuesSchema>
export const DNSPostmarkDomainValuesSchema = Type.Object(
  {
    DomainName: Type.String(),
    DomainId: Type.Number(),

    // Principal (DKIM)
    DKIMHost: Type.Optional(Type.String()),
    DKIMTextValue: Type.Optional(Type.String()),
    DKIMVerified: Type.Boolean(),

    // Response (CNAME)
    ReturnPathDomain: Type.Optional(Type.String()),
    ReturnPathDomainVerified: Type.Boolean(),
    ReturnPathDomainCNAMEValue: Type.Optional(Type.String()),
  },
  {
    $id: 'DNSPostmarkDomainValuesSchema',
  },
)

export type ListDomainsSchema = Static<typeof ListDomainsSchema>
export const ListDomainsSchema = PaginateInputSchema({
  postmarkVerified: Type.Optional(Type.Boolean()),
})

export type CreateSenderSignatureRequest = Static<typeof CreateSenderSignatureSchema>
export const CreateSenderSignatureSchema = Type.Object(
  {
    domainId: Uuid,
    name: Type.String(),
    fromEmail: Type.String(),
    replyToEmail: Type.Optional(Type.String()),
  },
  {
    $id: 'CreateSenderSignatureSchema',
  },
)

export type ListSenderSignatureSchema = Static<typeof ListSenderSignatureSchema>
export const ListSenderSignatureSchema = PaginateInputSchema({
  confirmed: Type.Optional(Type.Boolean()),
  domainNames: Type.Optional(Type.Array(Type.String())),
})

export type EmailMetricsSchema = Static<typeof EmailMetricsSchema>
export const EmailMetricsSchema = Type.Object(
  {
    totalSenderSignatures: Type.Number(),
    connectedSenderSignatures: Type.Number(),
    disconnectedSenderSignatures: Type.Number(),
  },
  {
    $id: 'EmailMetricsSchema',
  },
)

export type SafeEmailSenderSignaturesSchema = Static<typeof SafeEmailSenderSignaturesSchema>
export const SafeEmailSenderSignaturesSchema = Type.Omit(
  EmailSenderSignaturesSchema,
  ['postmarkId'],
  {
    $id: 'SafeEmailSenderSignaturesSchema',
  },
)

export type PostmarkMessageSendingResponseSchema = Static<
  typeof PostmarkMessageSendingResponseSchema
>
export const PostmarkMessageSendingResponseSchema = Type.Object({
  to: Type.Optional(EmailSchema),
  cc: Type.Optional(EmailSchema),
  bcc: Type.Optional(EmailSchema),
  submittedAt: DateSchema,
  messageId: Type.String(),
  errorCode: Type.Number(),
  message: Type.String(),
})

export const EmailFailedStatuses = EmailFailedStatusSchema.anyOf.map((status) => status.const)

export type PreviewEmailMessageSchema = Static<typeof PreviewEmailMessageSchema>
export const PreviewEmailMessageSchema = Type.Object({
  messageId: Uuid,
  senderSignatureId: Uuid,
  to: Type.Array(EmailSchema, {
    maxItems: 5,
    minItems: 1,
  }),
})
