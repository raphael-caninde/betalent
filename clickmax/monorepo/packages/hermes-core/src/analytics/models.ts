import { DateSchema } from '@clickmax/models/base'
import {
  type EmailFailedStatus,
  EmailFailedStatusSchema,
  type MessageInstanceStatus,
  MessageInstanceStatusSchema,
  type MessagePlatform,
  MessagePlatformSchema,
} from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'

export interface MessageCountRow<G extends boolean> {
  status: MessageInstanceStatus
  platform: MessagePlatform
  emailFailedStatus: EmailFailedStatus | null
  count: string | number | bigint
  leadId: G extends true ? string : never
}

export interface LeadOpenedMessageCountRow {
  total: string | number | bigint
  engaged: string | number | bigint
}

export type MessageMetricsOutputSchema = Static<typeof MessageMetricsOutputSchema>
export const MessageMetricsOutputSchema = Type.Partial(
  Type.Record(
    MessagePlatformSchema,
    Type.Composite([
      Type.Partial(
        Type.Record(
          EmailFailedStatusSchema,
          Type.Object({
            count: Type.Number({ minimum: 0 }),
            rate: Type.Number({ minimum: 0, maximum: 1 }),
          }),
        ),
      ),
      Type.Partial(
        Type.Record(
          MessageInstanceStatusSchema,
          Type.Object({
            count: Type.Number({ minimum: 0 }),
            rate: Type.Number({ minimum: 0, maximum: 1 }),
          }),
        ),
      ),
      Type.Object({
        total: Type.Number({ minimum: 0 }),
      }),
    ]),
  ),
)

export type MessageStatusAndPlatformSchema = Static<typeof MessageStatusAndPlatformSchema>
export const MessageStatusAndPlatformSchema = Type.Object({
  status: Type.Optional(MessageInstanceStatusSchema),
  platform: Type.Optional(MessagePlatformSchema),
})

export type PlatformAndNSchema = Static<typeof PlatformAndNSchema>
export const PlatformAndNSchema = Type.Object({
  n: Type.Number({ minimum: 1, default: 3, maximum: 10 }),
  platform: MessagePlatformSchema,
})

export type LeadOpenedMessageCountRowSchema = Static<typeof LeadOpenedMessageCountRowSchema>
export const LeadOpenedMessageCountRowSchema = Type.Object({
  total: Type.Number({ minimum: 0 }),
  engaged: Type.Number({ minimum: 0 }),
  rate: Type.Number({ minimum: 0, maximum: 1 }),
})

export type MetrifyMessagesFilterSchema = Static<typeof MetrifyMessagesFilterSchema>
export const MetrifyMessagesFilterSchema = Type.Composite([
  MessageStatusAndPlatformSchema,
  Type.Object({
    startDate: Type.Optional(DateSchema),
    endDate: Type.Optional(DateSchema),
  }),
])
