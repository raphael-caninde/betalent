import { HttpsSchema } from '@clickmax/envs'
import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
import { assertSchema, DateSchema, EmailSchema, MakeEnum, Nullable, Uuid } from '../base/schema.js'
import {
  type Addresses,
  type ApiFunnels,
  type ApiLeads,
  type ApiPages,
  type Cloakers,
  type Courses,
  type Domains,
  FunnelCategories,
  type FunnelEdges,
  type FunnelNodes,
  type Packs,
  type PageBuilds,
  PageCategories,
  type PagePacks,
  type Projects,
  type Sales,
  type UserInfos,
  type UserSessions,
  UserStatus,
  type Users,
  type ViewAnalyticsAbsolutes,
} from './types.js'

declare global {
  export namespace KyselyTypes {
    export type ProjectSetup = Static<typeof ProjectSetupSchema>
    export type ApiUsersCode = Static<typeof ApiUsersCodeSchema>
    export type ApiUsersKyc = Static<typeof ApiUsersKycSchema>
    export type ApiUsersConfigs = Static<typeof ApiUsersConfigsSchema>
  }
}

export type ProjectSetupSchema = Static<typeof ProjectSetupSchema>
export const ProjectSetupSchema = Type.Object({
  funnelId: Nullable(Uuid),
  checkoutLink: Nullable(HttpsSchema),
  confirmedWebhook: Type.Boolean(),
  useClickmaxDomain: Type.Boolean(),
})

export const FunnelCategoriesSchema = MakeEnum(FunnelCategories)
export const PageCategoriesSchema = MakeEnum(PageCategories)
export const UserStatusSchema = MakeEnum(UserStatus)

assertSchema<typeof AddressesSchema, Selectable<Addresses>>(true)
export const AddressesSchema = Type.Object({
  id: Uuid,
  userId: Nullable(Uuid),
  country: Nullable(Type.String()),
  city: Nullable(Type.String()),
  state: Nullable(Type.String()),
  zipCode: Nullable(Type.String()),
  street: Nullable(Type.String()),
  number: Nullable(Type.String()),
  neighborhood: Nullable(Type.String()),
  complement: Nullable(Type.String()),
  deletedAt: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof CloakersSchema, Selectable<Cloakers>>(true)
export const CloakersSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  route: Nullable(Type.String()),
  active: Type.Boolean(),
  filters: Nullable(Type.Unknown()),
  neutralPageType: Nullable(Type.String()),
  neutralPageUrl: Nullable(Type.String()),
  adPageType: Nullable(Type.String()),
  adPageUrl: Nullable(Type.String()),
  options: Nullable(Type.Unknown()),
  adPageId: Nullable(Uuid),
  domainId: Nullable(Uuid),
  neutralPageId: Nullable(Uuid),
  projectId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof CoursesSchema, Selectable<Courses>>(true)
export const CoursesSchema = Type.Object({
  id: Uuid,
  code: Type.String(),
  expireAt: Nullable(DateSchema),
  deletedAt: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof DomainsSchema, Selectable<Domains>>(true)
export const DomainsSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  status: Type.String(),
  origin: Type.String(),
  reseller: Type.Boolean(),
  options: Nullable(Type.Unknown()),
  postmarkDomainId: Nullable(Type.Number()),
  postmarkVerified: Type.Boolean(),
  ownerId: Nullable(Uuid),
  pageId: Nullable(Uuid),
  projectId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
  checkedAt: DateSchema,
})

assertSchema<typeof FunnelEdgesSchema, Selectable<FunnelEdges>>(true)
export const FunnelEdgesSchema = Type.Object({
  id: Uuid,
  type: Nullable(Type.String()),
  configs: Nullable(Type.Unknown()),
  fromNodeId: Nullable(Uuid),
  toNodeId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof FunnelNodesSchema, Selectable<FunnelNodes>>(true)
export const FunnelNodesSchema = Type.Object({
  id: Uuid,
  type: Type.String(),
  end: Type.Boolean(),
  totalViews: Type.Number(),
  pageId: Nullable(Uuid),
  funnelId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof FunnelsSchema, Selectable<ApiFunnels>>(true)
export const FunnelsSchema = Type.Object({
  id: Uuid,
  projectId: Nullable(Uuid),
  domainId: Nullable(Uuid),
  originalId: Nullable(Uuid),
  name: Type.String(),
  path: Type.String(),
  testMode: Type.Boolean(),
  active: Type.Boolean(),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  startNodeId: Nullable(Uuid),
  template: Type.Boolean(),
  deletedAt: Nullable(DateSchema),
  sharedName: Nullable(Type.String()),
  token: Nullable(Type.String()),
  uniqueShare: Nullable(Type.Boolean()),
  timesShared: Type.Number(),
  sharedAt: Nullable(DateSchema),
  description: Nullable(Type.String()),
  type: Nullable(Type.String()),
  imageUrl: Nullable(Type.String()),
  sharedInfo: Nullable(Type.Unknown()),
  courseId: Nullable(Uuid),
  steps: Type.Number(),
  productIds: Type.Array(Uuid),
  videos: Type.Array(Type.Unknown()),
  showVideos: Type.Boolean(),
  category: Nullable(FunnelCategoriesSchema),
})

assertSchema<typeof LeadsSchema, Selectable<ApiLeads>>(true)
export const LeadsSchema = Type.Object({
  id: Uuid,
  fullName: Nullable(Type.String()),
  email: Nullable(Type.String()),
  telephone: Nullable(Type.String()),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  pageId: Nullable(Uuid),
  configs: Nullable(Type.Unknown()),
  ownerId: Nullable(Uuid),
})

assertSchema<typeof PacksSchema, Selectable<Packs>>(true)
export const PacksSchema = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  name: Type.String(),
  funnels: Type.Array(Uuid),
  pages: Type.Array(Uuid),
  cloakers: Type.Array(Uuid),
  assets: Type.Array(Uuid),
  flows: Type.Array(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof PageBuildsSchema, Selectable<PageBuilds>>(true)
export const PageBuildsSchema = Type.Object({
  id: Uuid,
  pageId: Nullable(Uuid),
  html: Type.String(),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof PagePacksSchema, Selectable<PagePacks>>(true)
export const PagePacksSchema = Type.Object({
  id: Uuid,
  ownerId: Uuid,
  projectId: Uuid,
  name: Type.String(),
  active: Type.Boolean(),
  hex: Type.String(),
  category: Nullable(PageCategoriesSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof PagesSchema, Selectable<ApiPages>>(true)
export const PagesSchema = Type.Object({
  id: Uuid,
  projectId: Nullable(Uuid),
  domainId: Nullable(Uuid),
  funnelId: Nullable(Uuid),
  packId: Nullable(Uuid),
  name: Type.String(),
  description: Nullable(Type.String()),
  slug: Type.String(),
  type: Type.String(),
  tags: Type.Array(Type.String()),
  body: Nullable(Type.String()),
  mainCss: Nullable(Type.String()),
  sectionCss: Nullable(Type.String()),
  seoName: Nullable(Type.String()),
  seoDescription: Nullable(Type.String()),
  seoKeyWords: Nullable(Type.String()),
  template: Type.Boolean(),
  published: Type.Boolean(),
  isMainPackPage: Type.Boolean(),
  hex: Type.String(),
  category: Nullable(PageCategoriesSchema),
  productIds: Type.Array(Uuid),
  hasPriority: Type.Boolean(),
  active: Type.Boolean(),
  isSearchEnginesEnabled: Type.Boolean(),
  socialMediaShareCompanyName: Nullable(Type.String()),
  socialMediaShareTitle: Nullable(Type.String()),
  socialMediaShareDescription: Nullable(Type.String()),
  configs: Nullable(Type.Unknown()),
  editorVersion: Nullable(Type.String()),
  script: Nullable(Type.String()),
  originalId: Nullable(Uuid),
  sharedInfo: Nullable(Type.Unknown()),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof ProjectsSchema, Selectable<Projects>>(true)
export const ProjectsSchema = Type.Object({
  id: Uuid,
  ownerId: Nullable(Uuid),
  name: Type.String(),
  slug: Type.String(),
  active: Type.Boolean(),
  imageIconUrl: Nullable(Type.String()),
  imageCoverUrl: Nullable(Type.String()),
  configs: Nullable(Type.Unknown()),
  setup: Nullable(ProjectSetupSchema),
  isImported: Type.Boolean(),
  isDefault: Type.Boolean({ default: false }),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema),
})

assertSchema<typeof SalesSchema, Selectable<Sales>>(true)
export const SalesSchema = Type.Object({
  id: Uuid,
  product: Nullable(Type.String()),
  value: Nullable(Type.Number()),
  leadId: Nullable(Uuid),
  pageId: Nullable(Uuid),
  ownerId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof UserInfosSchema, Selectable<UserInfos>>(true)
export const UserInfosSchema = Type.Object({
  id: Uuid,
  cpf: Nullable(Type.String()),
  birthDate: Nullable(DateSchema),
  ownerId: Nullable(Uuid),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export type ApiUsersCodeSchema = Static<typeof ApiUsersCodeSchema>
export const ApiUsersCodeSchema = Type.Object({
  code: Type.String(),
  tries: Type.Integer({ minimum: 0, default: 0 }),
  expirationTime: DateSchema,
})

// A question pode existir mas ainda nao ter valor respondido (value Optional)
const QuestionSchema = Type.Object({ value: Type.Optional(Type.String()) })

// Esse tipo é de um JSON, logo a SSOT é esse schema
export type ApiUsersKycSchema = Static<typeof ApiUsersKycSchema>
export const ApiUsersKycSchema = Type.Object({
  data: Type.Object({
    question01: Type.Optional(QuestionSchema),
    question02: Type.Optional(QuestionSchema),
    question03: Type.Optional(QuestionSchema),
    question04: Type.Optional(QuestionSchema),
    question05: Type.Optional(QuestionSchema),
    question06: Type.Optional(QuestionSchema),
    question07: Type.Optional(QuestionSchema),
    question08: Type.Optional(QuestionSchema),
    question09: Type.Optional(QuestionSchema),
  }),
  version: Type.String(),
})

// Esse tipo é de um JSON, logo a SSOT é esse schema
export type ApiUsersConfigsSchema = Static<typeof ApiUsersConfigsSchema>
export const ApiUsersConfigsSchema = Type.Object({
  isViewModalVideoClickmax: Type.Optional(Type.Boolean()),
  isViewModalFunnelBuild: Type.Optional(Type.Boolean()),
})

assertSchema<typeof UsersSchema, Selectable<Users>>(true)
export const UsersSchema = Type.Object({
  id: Uuid,
  firstName: Type.String(),
  lastName: Type.String(),
  email: EmailSchema,
  password: Type.String(),
  active: Type.Boolean(),
  status: UserStatusSchema,
  refusedReason: Nullable(Type.String()),
  token: Nullable(Type.String()),
  imageUrl: Nullable(Type.String()),
  code: Nullable(ApiUsersCodeSchema),
  template: Type.Boolean({ default: false }),
  phone: Nullable(Type.String()),
  imported: Nullable(Type.Boolean()),
  invited: Nullable(Type.Boolean()),
  admin: Type.Boolean({ default: false }),
  planDuration: Nullable(Type.String()),
  kyc: Nullable(ApiUsersKycSchema),
  configs: Nullable(ApiUsersConfigsSchema),
  isFeatured: Type.Boolean({ default: false }),
  mobileToken: Nullable(Type.String()),
  featuredAt: Nullable(DateSchema),
  moderatorId: Nullable(Uuid),
  moderatedAt: Nullable(DateSchema),
  lastSeen: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof UserSessionsSchema, Selectable<UserSessions>>(true)
export const UserSessionsSchema = Type.Object({
  id: Uuid,
  ipAddress: Nullable(Type.String()),
  userAgent: Nullable(Type.String()),
  userId: Nullable(Uuid),
  loginAt: Nullable(DateSchema),
})

assertSchema<typeof ViewAnalyticsAbsolutesSchema, Selectable<ViewAnalyticsAbsolutes>>(true)
export const ViewAnalyticsAbsolutesSchema = Type.Object({
  uniqueId: Uuid,
  ownerId: Nullable(Uuid),
  projectId: Nullable(Uuid),
  funnelId: Nullable(Uuid),

  leads: Type.Number({ default: 0 }),
  leadsLast60Days: Type.Number({ default: 0 }),
  leadsLast30Days: Type.Number({ default: 0 }),
  leadsLast15Days: Type.Number({ default: 0 }),
  leadsLast14Days: Type.Number({ default: 0 }),
  leadsLast7Days: Type.Number({ default: 0 }),

  sales: Type.Number({ default: 0 }),
  salesLast60Days: Type.Number({ default: 0 }),
  salesLast30Days: Type.Number({ default: 0 }),
  salesLast15Days: Type.Number({ default: 0 }),
  salesLast14Days: Type.Number({ default: 0 }),
  salesLast7Days: Type.Number({ default: 0 }),

  buyers: Type.Number({ default: 0 }),
  buyersLast60Days: Type.Number({ default: 0 }),
  buyersLast30Days: Type.Number({ default: 0 }),
  buyersLast15Days: Type.Number({ default: 0 }),
  buyersLast14Days: Type.Number({ default: 0 }),
  buyersLast7Days: Type.Number({ default: 0 }),

  revenue: Type.Number({ default: 0 }),
  revenueLast60Days: Type.Number({ default: 0 }),
  revenueLast30Days: Type.Number({ default: 0 }),
  revenueLast15Days: Type.Number({ default: 0 }),
  revenueLast14Days: Type.Number({ default: 0 }),
  revenueLast7Days: Type.Number({ default: 0 }),
})
