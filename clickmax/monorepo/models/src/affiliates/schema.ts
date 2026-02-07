import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
import { assertSchema, DateSchema, EmailSchema, MakeEnum, Nullable, Uuid } from '../base/schema.js'
import type {
  AffiliatesMessages,
  AffiliatesOffers,
  Affiliations,
  Configs,
  DuplicatedProjects,
  ProjectAffiliations,
} from './types.js'
import {
  AffiliationStatus,
  CommissioningRule,
  ConfigsStatus,
  OwnerApprovalStatus,
} from './types.js'

declare global {
  export namespace KyselyTypes {
    export type AffiliatesConfigTypes = Static<typeof ConfigTypesSchema>
  }
}

export const CommissionSchema = Type.Integer({ minimum: 1, maximum: 99 })

export const AffiliationStatusSchema = MakeEnum(AffiliationStatus)
export const CommissioningRuleSchema = MakeEnum(CommissioningRule)
export const ConfigStatusSchema = MakeEnum(ConfigsStatus)
export const OwnerApprovalStatusSchema = MakeEnum(OwnerApprovalStatus)

assertSchema<typeof AffiliationSchema, Selectable<Affiliations>>(true)
export const AffiliationSchema = Type.Object({
  id: Uuid,
  email: Type.String(),
  commission: CommissionSchema,
  status: AffiliationStatusSchema,
  hash: Type.String(),
  ownerId: Uuid,
  affiliateId: Nullable(Uuid),
  offerId: Uuid,
  isSuspended: Type.Boolean({ default: false }),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

export const ConfigTypesSchema = Type.Object({
  pages: Type.Array(Type.String()),
  funnels: Type.Array(Type.String()),
  flows: Type.Array(Type.String()),
  cloakers: Type.Array(Type.String()),
  assets: Type.Array(Type.String()),
})

assertSchema<typeof ConfigSchema, Selectable<Configs>>(true)
export const ConfigSchema = Type.Object({
  id: Uuid,
  hash: Type.String(),
  description: Nullable(Type.String()),
  about: Nullable(Type.String()),
  isActive: Type.Boolean({ default: false }),
  isEditableProject: Type.Boolean({ default: false }),
  isOnMarketplace: Type.Boolean({ default: false }),
  thumbnail: Nullable(Type.String()),
  config: Nullable(ConfigTypesSchema),
  projectId: Uuid,
  ownerId: Uuid,
  tags: Type.Array(Type.String(), { default: [] }),
  commissioningRule: CommissioningRuleSchema,
  mainOffer: Nullable(Uuid),
  status: ConfigStatusSchema,
  isManualApproval: Type.Boolean({ default: false }),
  isNotificationAllowed: Type.Boolean({ default: false }),
  isBuyerDataAllowed: Type.Boolean({ default: false }),
  isGlobalCommissionActive: Type.Boolean({ default: false }),
  isFeatured: Type.Boolean({ default: false }),
  featuredAt: Nullable(DateSchema),
  refusedReason: Nullable(Type.String()),
  internalNotes: Nullable(Type.String()),
  moderatorId: Nullable(Uuid),
  moderatedAt: Nullable(DateSchema),
  supportEmail: Nullable(Type.String()),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof OfferSchema, Selectable<AffiliatesOffers>>(true)
export const OfferSchema = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  commission: CommissionSchema,
  hash: Nullable(Type.String()),
  configId: Nullable(Uuid),
  isActive: Type.Boolean({ default: false }),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof DuplicatedProject, Selectable<DuplicatedProjects>>(true)
export const DuplicatedProject = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  configId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof MessagesSchema, Selectable<AffiliatesMessages>>(true)
export const MessagesSchema = Type.Object({
  id: Uuid,
  title: Type.String(),
  content: Type.String(),
  material: Nullable(Type.String()),
  projectId: Type.String(),
  readBy: Type.Array(Type.String(), { default: [] }),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof ProjectAffiliationsSchema, Selectable<ProjectAffiliations>>(true)
export const ProjectAffiliationsSchema = Type.Object({
  id: Uuid,
  ownerApprovalStatus: OwnerApprovalStatusSchema,
  requestMessage: Nullable(Type.String()),
  affiliateId: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  configId: Uuid,
  affiliateName: Nullable(Type.String()),
  email: Nullable(EmailSchema),
  isSuspended: Type.Boolean({ default: false }),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})
