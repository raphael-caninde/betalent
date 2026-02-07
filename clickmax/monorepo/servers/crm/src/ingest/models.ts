import { EmailSchema, Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'

export type IngestTokenSchema = Static<typeof IngestTokenSchema>
export const IngestTokenSchema = Type.Object({
  email: EmailSchema,
  name: Type.String(),
  telephone: Type.String({ pattern: /^\d+$/.source }),
  utmSource: Type.Optional(Type.String()),
  utmMedium: Type.Optional(Type.String()),
  utmCampaign: Type.Optional(Type.String()),
  utmContent: Type.Optional(Type.String()),
  utmTerm: Type.Optional(Type.String()),
})

export type LeadAndDealIdSchema = Static<typeof LeadAndDealIdSchema>
export const LeadAndDealIdSchema = Type.Object({ leadId: Uuid })
