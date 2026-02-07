import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
import {
  AscDescSchema,
  assertSchema,
  DateSchema,
  EmailSchema,
  MakeEnum,
  Nullable,
  NumericString,
  TelephoneSchema,
  Uuid,
} from '../base/schema.js'
import {
  type AppliedTags,
  EmailValidationStatus,
  Gender,
  type KanbanSettings,
  type LeadActivity,
  LeadStatus,
  type LeadSubmissions,
  type Leads,
  type Lists,
  type PublicIngestLinks,
  type Tags,
} from './types.js'

declare global {
  export namespace KyselyTypes {
    export type CrmListFilter = Static<typeof CrmListFilterSchema>
    export type CrmWhatsAppInstanceCredentials = Static<typeof CrmWhatsAppInstanceCredentialsSchema>
    export type CrmEmailStreamSignatures = Static<typeof CrmEmailStreamSignaturesSchema>

    export type CrmLeadsPreferences = any
    export type CrmLeadsUserInfo = any
  }
}

// Esse tipo é de um JSON, logo a SSoT é esse schema
export type CrmEmailStreamSignaturesSchema = Static<typeof CrmEmailStreamSignaturesSchema>
export const CrmEmailStreamSignaturesSchema = Type.Object({
  postmarkId: Type.Number(),
  domain: Type.String(),
  name: Type.String(),
  emailAddress: Type.String({ format: 'email' }),
  replyToEmailAddress: Type.Optional(Type.String({ format: 'email' })),
  confirmed: Type.Boolean({ default: false }),
})

export type CrmWhatsAppInstanceCredentialsSchema = Static<
  typeof CrmWhatsAppInstanceCredentialsSchema
>
export const CrmWhatsAppInstanceCredentialsSchema = Type.Object({
  zApiToken: Type.String({ minLength: 24, maxLength: 32 }),
  zApiSecurityToken: Type.String({ minLength: 24, maxLength: 64 }),
})

assertSchema<typeof PublicIngestLinksSchema, Selectable<PublicIngestLinks>>(true)
export const PublicIngestLinksSchema = Type.Object({
  id: Uuid,
  urlToken: Type.String(),
  name: Type.String(),
  active: Type.Boolean(),
  ownerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof KanbanSettingsSchema, Selectable<KanbanSettings>>(true)
export const KanbanSettingsSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  isMain: Type.Boolean(),
  description: Nullable(Type.String()),
  color: Type.String(),
  ownerId: Uuid,
})

assertSchema<typeof AppliedTagsSchema, Selectable<AppliedTags>>(true)
export const AppliedTagsSchema = Type.Object({
  payload: Nullable(Type.Unknown()),
  schema: Nullable(Type.String()),
  leadId: Uuid,
  tagId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof GenderSchema, Gender>(true)
export const GenderSchema = MakeEnum(Gender)

assertSchema<typeof EmailValidationStatusSchema, EmailValidationStatus>(true)
export const EmailValidationStatusSchema = MakeEnum(EmailValidationStatus)

assertSchema<typeof LeadStatusSchema, LeadStatus>(true)
export const LeadStatusSchema = MakeEnum(LeadStatus)

assertSchema<typeof LeadsSchema, Selectable<Leads>>(true)
export const LeadsSchema = Type.Object({
  id: Uuid,
  name: Nullable(Type.String()),
  ipAddress: Nullable(Type.String()),
  userInfo: Nullable(Type.Any()),
  language: Nullable(Type.String()),
  email: Nullable(EmailSchema),
  secondaryEmail: Nullable(EmailSchema),
  telephone: Nullable(TelephoneSchema),
  whatsappNumber: Nullable(Type.String()),
  telegramId: Nullable(NumericString),
  city: Nullable(Type.String()),
  state: Nullable(Type.String()),
  address: Nullable(Type.String()),
  delivery: Nullable(Type.String()),
  genderIdentity: Nullable(GenderSchema),
  publicIngestLinkId: Nullable(Uuid),
  preferences: Nullable(Type.Any()),
  profession: Nullable(Type.String()),
  birthday: Nullable(DateSchema),
  document: Nullable(Type.String()),
  client: Type.Boolean(),
  score: Type.Number(),
  lgpdApproved: Type.Boolean(),
  visitors: Type.Array(Type.String()),
  status: LeadStatusSchema,
  ownerId: Uuid,
  projectId: Nullable(Uuid),
  pageId: Nullable(Uuid),
  funnelId: Nullable(Uuid),
  emailStatus: EmailValidationStatusSchema,
  emailValidatedAt: Nullable(DateSchema),
  emailInvalidReason: Nullable(Type.String()),
  deletedAt: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof LeadSubmissionsSchema, Selectable<LeadSubmissions>>(true)
export const LeadSubmissionsSchema = Type.Object({
  id: Uuid,
  leadId: Uuid,
  cookie: Nullable(Type.String()),
  utmSource: Nullable(Type.String()),
  utmMedium: Nullable(Type.String()),
  utmCampaign: Nullable(Type.String()),
  utmContent: Nullable(Type.String()),
  utmTerm: Nullable(Type.String()),
  referer: Nullable(Type.String()),
  createdAt: DateSchema,
})

// Esse tipo é de um JSON, logo a SSoT é esse schema
export type CrmListFilterSchema = Static<typeof CrmListFilterSchema>
export const CrmListFilterSchema = Type.Partial(
  Type.Object({
    searchText: Type.String(),
    projects: Type.Array(Type.String()),
    funnels: Type.Array(Type.String()),
    pages: Type.Array(Type.String()),
    tags: Type.Array(Type.String()),
    dateRange: Type.Object({
      from: DateSchema,
      to: DateSchema,
    }),
    productsSoldRange: Type.Object({
      min: Type.Number(),
      max: Type.Number(),
    }),
    productsPriceRange: Type.Object({
      from: Type.Number(),
      to: Type.Number(),
    }),
    utm_source: Type.String(),
    utm_medium: Type.String(),
    utm_campaign: Type.String(),
    utm_term: Type.String(),
    utm_content: Type.String(),
    includes: Type.Array(Type.String()),
    excludes: Type.Array(Type.String()),
    name: Type.String(),
    email: Type.String(),
    document: Type.String(),
    status: Type.Array(LeadStatusSchema),
  }),
)

assertSchema<typeof ListsSchema, Selectable<Lists>>(true)
export const ListsSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  description: Type.String(),
  filter: CrmListFilterSchema,
  favorite: Type.Boolean(),
  ownerId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

export type HexSchema = Static<typeof HexSchema>
export const HexSchema = Type.String({
  maxLength: 6,
  minLength: 6,
})

assertSchema<typeof TagsSchema, Selectable<Tags>>(true)
export const TagsSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  ownerId: Uuid,
  color: HexSchema,
  system: Type.Boolean(),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

export type LeadsOrderBy = Static<typeof LeadsOrderBy>
export const LeadsOrderBy = Type.Partial(
  Type.Object({
    name: AscDescSchema,
    email: AscDescSchema,
    updatedAt: AscDescSchema,
    createdAt: AscDescSchema,
    deletedAt: AscDescSchema,
  }),
)

assertSchema<typeof LeadActivitySchema, Selectable<LeadActivity>>(true)
export const LeadActivitySchema = Type.Object({
  id: Uuid,
  leadId: Uuid,
  name: Type.String(),
  category: Type.String(),
  eventName: Type.String(),
  meta: Nullable(Type.Unknown()),
  aggregateId: Nullable(Type.String()),
  createdAt: DateSchema,
})

export type AddressSchema = Static<typeof AddressSchema>
export const AddressSchema = Type.Object({
  street: Nullable(Type.String()),
  number: Nullable(Type.String()),
  complement: Nullable(Type.String()),
  neighborhood: Nullable(Type.String()),
  city: Nullable(Type.String()),
  state: Nullable(Type.String()),
  country: Nullable(Type.String()),
  zipCode: Nullable(Type.String()),
})
