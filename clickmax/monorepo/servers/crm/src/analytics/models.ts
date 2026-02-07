import { DateSchema } from '@clickmax/models/base'
import { type EmailValidationStatus, EmailValidationStatusSchema } from '@clickmax/models/crm'
import { type Static, Type } from '@sinclair/typebox'

export type UtmTagsSchema = Static<typeof UtmTagsSchema>
export const UtmTagsSchema = Type.Union([
  Type.Literal('utmSource'),
  Type.Literal('utmMedium'),
  Type.Literal('utmCampaign'),
  Type.Literal('utmTerm'),
  Type.Literal('utmContent'),
])

export const UtmTagsReference = UtmTagsSchema.anyOf.map((c) => c.const)

export type UtmAnalyticsSchema = Static<typeof UtmAnalyticsSchema>
export const UtmAnalyticsSchema = Type.Record(
  UtmTagsSchema,
  Type.Array(
    Type.Object({
      count: Type.Number(),
      rate: Type.Number(),
      value: Type.String(),
    }),
  ),
)
export type UtmOutputSchema = Static<typeof UtmOutputSchema>
export const UtmOutputSchema = Type.Composite([
  Type.Object({
    totalLeadsSubmission: Type.Number(),
  }),
  UtmAnalyticsSchema,
])

export type GetValidatedEmailsMetricsFilter = Static<typeof GetValidatedEmailsMetricsFilter>
export const GetValidatedEmailsMetricsFilter = Type.Optional(
  Type.Object({
    startDate: Type.Optional(DateSchema),
    endDate: Type.Optional(DateSchema),
  }),
)
export type ValidatedLeadCountRow = {
  emailStatus: EmailValidationStatus
  count: string | number | bigint
}

export type GetValidatedEmailsMetricsOutput = Static<typeof GetValidatedEmailsMetricsOutput>
export const GetValidatedEmailsMetricsOutput = Type.Object({
  total: Type.Number(),
  metrics: Type.Record(
    EmailValidationStatusSchema,
    Type.Object({
      count: Type.Number({ minimum: 0 }),
      rate: Type.Number({ minimum: 0, maximum: 1 }),
    }),
  ),
})
