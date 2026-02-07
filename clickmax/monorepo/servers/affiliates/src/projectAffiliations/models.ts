import {
  OfferSchema as AffiliationOfferSchema,
  AffiliationSchema,
  ConfigSchema,
  ProjectAffiliationsSchema,
} from '@clickmax/models/affiliates'
import { ProjectsSchema, UsersSchema } from '@clickmax/models/api'
import { DateSchema, Nullable, PaginateOutputSchema, Uuid } from '@clickmax/models/base'
import { OfferSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type CreateProjectAffiliationBody = Static<typeof CreateProjectAffiliationBody>
export const CreateProjectAffiliationBody = Type.Object({
  projectId: ProjectsSchema.properties.id,
  requestMessage: ProjectAffiliationsSchema.properties.requestMessage,
})

const { createdAt, updatedAt, ...ProjectAffiliationResponse } = ProjectAffiliationsSchema.properties
export type CreateProjectAffiliationResponse = Static<typeof CreateProjectAffiliationResponse>
export const CreateProjectAffiliationResponse = Type.Object({
  ...ProjectAffiliationResponse,
  projectName: ProjectsSchema.properties.name,
  projectSlug: ProjectsSchema.properties.slug,
})

export type FiltersSchema = Static<typeof FiltersSchema>
export const FiltersSchema = Type.Optional(
  Type.Object({
    client: Type.Optional(Type.String()),
    selectedProjects: Type.Optional(Type.Array(Type.String())),
    commission: Type.Optional(
      Type.Object({
        initial: Type.Optional(Type.Number()),
        final: Type.Optional(Type.Number()),
      }),
    ),
    salesAmount: Type.Optional(
      Type.Object({
        initial: Type.Optional(Type.Number()),
        final: Type.Optional(Type.Number()),
      }),
    ),
    affiliationDate: Type.Optional(
      Type.Object({ initial: Type.Optional(Type.String()), final: Type.Optional(Type.String()) }),
    ),
  }),
)

export type UpdateApprovalStatusBody = Static<typeof UpdateApprovalStatusBody>
export const UpdateApprovalStatusBody = Type.Object({
  projectId: ProjectsSchema.properties.id,
  affiliateId: UsersSchema.properties.id,
  newStatus: ProjectAffiliationsSchema.properties.ownerApprovalStatus,
})

export type PaginationParams = Static<typeof PaginationParams>
export const PaginationParams = Type.Object({
  page: Type.Optional(Type.Number()),
  perPage: Type.Optional(Type.Number()),
  order: Type.Optional(Type.Union([Type.Literal('asc'), Type.Literal('desc')])),
})

export type GetPendingRequestsResponse = Static<typeof GetPendingRequestsResponse>
export const GetPendingRequestsResponse = Type.Object({
  affiliateId: UsersSchema.properties.id,
  affiliateName: Type.String(),
  email: UsersSchema.properties.email,
  projectId: ProjectsSchema.properties.id,
  projectName: ProjectsSchema.properties.name,
  commission: Nullable(AffiliationOfferSchema.properties.commission),
  date: Type.String(),
  requestMessage: ProjectAffiliationsSchema.properties.requestMessage,
})

export type GetAffiliateSalesHistoryParams = Static<typeof GetAffiliateSalesHistoryParams>
export const GetAffiliateSalesHistoryParams = Type.Object({
  id: ProjectsSchema.properties.id,
  affiliateId: UsersSchema.properties.id,
})

export type TransactionSchema = Static<typeof TransactionSchema>
export const TransactionSchema = Type.Object({
  date: Type.String(),
  buyerName: Type.String(),
  buyerEmail: UsersSchema.properties.email,
  status: Type.String(),
  offerName: OfferSchema.properties.name,
  utmSource: Nullable(Type.String()),
  value: Type.Number(),
  netValue: Type.Number(),
})

export type GetAffiliateSalesHistoryResponse = Static<typeof GetAffiliateSalesHistoryResponse>
export const GetAffiliateSalesHistoryResponse = Type.Object({
  projectAffiliationInfo: Type.Object({
    affiliateId: UsersSchema.properties.id,
    affiliateName: Type.String(),
    projectId: ProjectsSchema.properties.id,
    projectName: ProjectsSchema.properties.name,
    numberOfSales: Type.Number(),
    totalSalesAmount: Type.Number(),
  }),
  transactions: PaginateOutputSchema(TransactionSchema),
})

export type ProjectAffiliationSchema = Static<typeof ProjectAffiliationSchema>
export const ProjectAffiliationSchema = Type.Object({
  id: ProjectAffiliationsSchema.properties.id,
  affiliateId: Nullable(UsersSchema.properties.id),
  affiliateName: Type.String(),
  affiliationDate: DateSchema,
  email: UsersSchema.properties.email,
  projectId: ProjectsSchema.properties.id,
  projectName: ProjectsSchema.properties.name,
  status: Type.Boolean(),
  numberOfSales: Type.Number(),
  salesAmount: Type.Number(),
  commissionsPaidValue: Type.Number(),
  offers: Type.Array(
    Type.Object({
      offerId: OfferSchema.properties.id,
      offerHash: OfferSchema.properties.hash,
      name: OfferSchema.properties.name,
      price: OfferSchema.properties.originalPrice,
      affiliateCommission: AffiliationOfferSchema.properties.commission,
      affiliationId: AffiliationSchema.properties.id,
      affiliateHash: AffiliationSchema.properties.hash,
    }),
  ),
})

export type GetProjectAffiliationsResponse = Static<typeof GetProjectAffiliationsResponse>
export const GetProjectAffiliationsResponse = Type.Object({
  ownerProjects: Type.Array(
    Type.Object({
      projectId: ProjectsSchema.properties.id,
      projectName: ProjectsSchema.properties.name,
      numberOfAffiliates: Type.Number(),
    }),
  ),
  globalAffiliationsInfo: Type.Object({
    numberOfAffiliates: Type.Number(),
    salesAmount: Type.Number(),
    commissionsPaidValue: Type.Number(),
  }),
  projectAffiliations: PaginateOutputSchema(ProjectAffiliationSchema),
})

const AffiliationSchemaDashboard = Type.Object({
  affiliationId: AffiliationSchema.properties.id,
  offerId: AffiliationSchema.properties.offerId,
  affiliateCommission: AffiliationSchema.properties.commission,
  affiliateHash: AffiliationSchema.properties.hash,
})

const ProjectAffiliationSchemaDashboard = Type.Object({
  id: Uuid,
  affiliateId: AffiliationSchema.properties.affiliateId,
  affiliateName: Nullable(Type.String()),
  email: Nullable(UsersSchema.properties.email),
  projectId: ProjectsSchema.properties.id,
  ownerApprovalStatus: ProjectAffiliationsSchema.properties.ownerApprovalStatus,
  isSuspended: ProjectAffiliationsSchema.properties.isSuspended,
  affiliationDate: DateSchema,
  isActive: ConfigSchema.properties.isActive,
  configStatus: ConfigSchema.properties.status,
  mainOffer: Nullable(OfferSchema.properties.id),
  affiliations: Type.Array(AffiliationSchemaDashboard),
  totalAffiliates: Nullable(Type.Number()),
  total: Nullable(Type.Number()),
})

const ProjectAffiliationsSchemaDashboard = Type.Array(ProjectAffiliationSchemaDashboard)

export type ProjectAffiliationDashboard = Static<typeof ProjectAffiliationSchemaDashboard>
export type ProjectAffiliationsDashboard = Static<typeof ProjectAffiliationsSchemaDashboard>
