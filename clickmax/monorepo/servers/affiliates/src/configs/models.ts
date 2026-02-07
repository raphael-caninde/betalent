import { ConfigSchema, OfferSchema } from '@clickmax/models/affiliates'
import { ProjectsSchema, UsersSchema } from '@clickmax/models/api'
import { DateSchema, Nullable, Uuid } from '@clickmax/models/base'
import { AssetsSchema } from '@clickmax/models/editor'
import { ProductSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

export type CreateOrUpdateConfigBody = Static<typeof CreateOrUpdateConfigBody>
export const CreateOrUpdateConfigBody = Type.Object({
  projectId: ProjectsSchema.properties.id,
  description: ConfigSchema.properties.description,
  about: ConfigSchema.properties.about,
  config: Nullable(
    Type.Object({
      offers: Type.Array(
        Type.Object({
          offerId: ProductSchema.properties.id,
          commission: OfferSchema.properties.commission,
        }),
      ),
      pages: Type.Array(Type.String()),
      funnels: Type.Array(Type.String()),
      flows: Type.Array(Type.String()),
      cloakers: Type.Array(Type.String()),
      assets: Type.Array(Type.String()),
    }),
  ),
  isActive: ConfigSchema.properties.isActive,
  isEditableProject: ConfigSchema.properties.isEditableProject,
  isOnMarketplace: ConfigSchema.properties.isOnMarketplace,
  mainOffer: ConfigSchema.properties.mainOffer,
  tags: ConfigSchema.properties.tags,
  isManualApproval: ConfigSchema.properties.isManualApproval,
  isBuyerDataAllowed: ConfigSchema.properties.isBuyerDataAllowed,
  isNotificationAllowed: ConfigSchema.properties.isNotificationAllowed,
  isGlobalCommissionActive: ConfigSchema.properties.isGlobalCommissionActive,
  supportEmail: ConfigSchema.properties.supportEmail,
})

export type FullConfigResponse = Static<typeof FullConfigResponse>
export const FullConfigResponse = Type.Object({
  id: ConfigSchema.properties.id,
  hash: ConfigSchema.properties.hash,
  projectId: ProjectsSchema.properties.id,
  description: ConfigSchema.properties.description,
  about: ConfigSchema.properties.about,
  config: Nullable(
    Type.Intersect([
      ConfigSchema.properties.config,
      Type.Object({
        offers: Type.Array(
          Type.Object({
            offerId: ProductSchema.properties.id,
            commission: OfferSchema.properties.commission,
          }),
        ),
      }),
    ]),
  ),
  isActive: ConfigSchema.properties.isActive,
  status: ConfigSchema.properties.status,
  isEditableProject: ConfigSchema.properties.isEditableProject,
  isOnMarketplace: ConfigSchema.properties.isOnMarketplace,
  mainOffer: ConfigSchema.properties.mainOffer,
  tags: ConfigSchema.properties.tags,
  commissioningRule: ConfigSchema.properties.commissioningRule,
  thumbnail: ConfigSchema.properties.thumbnail,
  isManualApproval: ConfigSchema.properties.isManualApproval,
  isBuyerDataAllowed: ConfigSchema.properties.isBuyerDataAllowed,
  isNotificationAllowed: ConfigSchema.properties.isNotificationAllowed,
  isGlobalCommissionActive: ConfigSchema.properties.isGlobalCommissionActive,
  supportEmail: ConfigSchema.properties.supportEmail,
})

export type FullConfigFromDatabase = Static<typeof FullConfigFromDatabase>
export const FullConfigFromDatabase = Type.Object({
  id: ConfigSchema.properties.id,
  hash: ConfigSchema.properties.hash,
  projectId: ProjectsSchema.properties.id,
  description: ConfigSchema.properties.description,
  about: ConfigSchema.properties.about,
  config: ConfigSchema.properties.config,
  isActive: ConfigSchema.properties.isActive,
  isEditableProject: ConfigSchema.properties.isEditableProject,
  isOnMarketplace: ConfigSchema.properties.isOnMarketplace,
  mainOffer: ConfigSchema.properties.mainOffer,
  tags: ConfigSchema.properties.tags,
  commissioningRule: ConfigSchema.properties.commissioningRule,
  thumbnail: ConfigSchema.properties.thumbnail,
  isManualApproval: ConfigSchema.properties.isManualApproval,
  isBuyerDataAllowed: ConfigSchema.properties.isBuyerDataAllowed,
  isNotificationAllowed: ConfigSchema.properties.isNotificationAllowed,
  isGlobalCommissionActive: ConfigSchema.properties.isGlobalCommissionActive,
  supportEmail: ConfigSchema.properties.supportEmail,
  status: ConfigSchema.properties.status,
})

export const DomainApiResponse = Type.Object({
  id: Type.String({ format: 'uuid' }),
  ownerId: UsersSchema.properties.id,
  projectId: ProductSchema.properties.id,
  pageId: Type.String({ format: 'uuid' }),
  name: Type.String(),
  status: Type.String(),
  origin: Type.String(),
  reseller: Type.Boolean(),
  options: Type.Object({
    hasMetaTiktok: Type.Boolean(),
    hasMetaTaboola: Type.Boolean(),
    hasMetaTwitter: Type.Boolean(),
    hasMetaFacebook: Type.Boolean(),
    hasMetaGoogleAds: Type.Boolean(),
    hasMetaPinterest: Type.Boolean(),
    hasMetaGoogleAnalytics: Type.Boolean(),
  }),
})

export const PageObject = Type.Object({
  id: Type.String({ format: 'uuid' }),
  projectId: ProductSchema.properties.id,
  domainId: DomainApiResponse.properties.id,
  originalId: Type.String(),
  name: Type.String(),
  slug: Type.String({ pattern: '^[a-zA-Z0-9-]*$' }),
  type: Type.String(),
  description: Type.Optional(Type.String()),
  body: Type.Optional(Type.String()),
  template: Type.Optional(Type.Boolean()),
  script: Type.Optional(Type.String()),
  mainCss: Type.Optional(Type.String()),
  sectionCss: Type.Optional(Type.String()),
  seoName: Type.Optional(Type.String()),
  seoDescription: Type.Optional(Type.String()),
  seoKeyWords: Type.Optional(Type.String()),
  isSearchEnginesEnabled: Type.Optional(Type.Boolean()),
  socialMediaShareCompanyName: Type.Optional(Type.String()),
  socialMediaShareTitle: Type.Optional(Type.String()),
  socialMediaShareDescription: Type.Optional(Type.String()),
  configs: Type.Optional(
    Type.Object({
      formRedirectUrl: Type.Optional(Type.String()),
      scriptHead: Type.Optional(Type.String()),
      scriptPixel: Type.Optional(Type.String()),
      scriptGTM: Type.Optional(Type.String()),
    }),
  ),
  sharedInfo: Type.Optional(
    Type.Object({
      originalOwnerName: Type.Optional(Type.String()),
    }),
  ),
})

export type DuplicatedPages = Static<typeof DuplicatedPages>
export const DuplicatedPages = Type.Array(PageObject)

export const FunnelObject = Type.Object({
  id: Type.String({ format: 'uuid' }),
  projectId: Type.String(),
  domainId: Type.String(),
  originalId: Type.String(),
  startNodeId: Type.String(),
  name: Type.String(),
  description: Type.String(),
  path: Type.String({ pattern: '^[a-zA-Z0-9-]*$' }),
  token: Type.Optional(Type.String()),
  sharedName: Type.Optional(Type.String()),
  uniqueShare: Type.Optional(Type.Boolean()),
  timesShared: Type.Number(),
  template: Type.Optional(Type.Boolean()),
  type: Type.Optional(Type.String()),
  category: Nullable(Type.Union([Type.Literal('basic'), Type.Literal('premium')])),
  testMode: Type.Boolean(),
  active: Type.Boolean(),
  sharedInfo: Type.Object({
    originalOwnerName: Type.String(),
  }),
  videos: Type.Array(Type.Object({})),
  courseId: Type.String(),
})

export type DuplicatedFunnels = Static<typeof DuplicatedFunnels>
export const DuplicatedFunnels = Type.Array(FunnelObject)

export type CloakerObject = Static<typeof CloakerObject>
export const CloakerObject = Type.Object({
  projectId: ProjectsSchema.properties.id,
  domainId: DomainApiResponse.properties.id,
  name: Type.String(),
  route: Type.String({
    pattern: '^[a-zA-Z0-9-]*$',
  }),
  active: Type.Boolean(),
  filters: Type.Object({
    blockedCountries: Type.Array(Type.String()),
    blockedOS: Type.Array(Type.String()),
    blockedIPs: Type.Array(Type.String()),
    blockedBrowsers: Type.Array(Type.String()),
    blockedPlatforms: Type.Array(Type.String()),
  }),
  neutralPageType: Nullable(Type.String()),
  neutralPageUrl: Nullable(Type.String()),
  neutralPageId: Nullable(Type.String()),
  adPageType: Nullable(Type.String()),
  adPageUrl: Nullable(Type.String()),
  adPageId: Nullable(Type.String()),
  options: Type.Object({
    clicksToForceNeutralPageUpTo: Type.Number(),
    disableBackButton: Type.Boolean(),
    replaceBackButtonUrl: Type.String(),
    fixDestinationLinkForRepeatedHits: Type.Boolean(),
    blockWithoutUTM: Type.Boolean(),
    disableRightClick: Type.Boolean(),
  }),
})

export type DuplicatedCloakers = Static<typeof DuplicatedCloakers>
export const DuplicatedCloakers = Type.Array(CloakerObject)

export type AssetObject = Static<typeof AssetObject>
export const AssetObject = Type.Object({
  id: Uuid,
  userId: Uuid,
  folderId: Uuid,
  name: Type.String(),
  alt: Type.String(),
  path: Type.String({ format: 'uri' }),
  type: Type.Union([
    Type.Literal('video'),
    Type.Literal('image'),
    Type.Literal('audio'),
    Type.Literal('file'),
    Type.Literal('zip'),
    Type.Literal('code'),
  ]),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  size: Type.Number(),
  deletedAt: Nullable(DateSchema),
  relations: Type.Object({
    folder: Type.Object({}),
  }),
})

export type DuplicatedAssets = Static<typeof DuplicatedAssets>
export const DuplicatedAssets = Type.Array(AssetObject)

export type DuplicatedByConfigResponse = Static<typeof DuplicatedByConfigResponse>
export const DuplicatedByConfigResponse = Type.Object({
  duplicatedProject: ProjectsSchema,
  duplicatedDomain: DomainApiResponse,
  duplicatedPages: DuplicatedPages,
  duplicatedFunnels: DuplicatedFunnels,
  duplicatedCloakers: DuplicatedCloakers,
  duplicatedAssets: DuplicatedAssets,
})

export type UploadConfigThumbnailBody = Static<typeof UploadConfigThumbnailBody>
export const UploadConfigThumbnailBody = Type.Object({
  mimetype: Type.String(),
})

export type UploadConfigThumbnailResponse = Static<typeof UploadConfigThumbnailResponse>
export const UploadConfigThumbnailResponse = Type.Object({
  signedUrl: Type.String(),
  filename: Type.String(),
  finalUrl: Type.String(),
})

export type SaveThumbnailUrlBody = Static<typeof SaveThumbnailUrlBody>
export const SaveThumbnailUrlBody = Type.Object({
  finalUrl: Type.String({ format: 'uri' }),
})

export type GetPagesForSelectionResponse = Static<typeof GetPagesForSelectionResponse>
export const GetPagesForSelectionResponse = Type.Object({
  quantity: Type.Number(),
  pages: Type.Array(
    Type.Object({
      id: PageObject.properties.id,
      name: PageObject.properties.name,
      slug: PageObject.properties.slug,
      domainName: DomainApiResponse.properties.name,
      type: PageObject.properties.type,
      isInFunnel: Type.Boolean(),
    }),
  ),
})

export type GetFunnelsForSelectionResponse = Static<typeof GetFunnelsForSelectionResponse>
export const GetFunnelsForSelectionResponse = Type.Object({
  quantity: Type.Number(),
  funnels: Type.Array(
    Type.Object({
      id: FunnelObject.properties.id,
      name: FunnelObject.properties.name,
      pagesQuantity: Type.Number(),
    }),
  ),
})

export type GetCloakersForSelectionBody = Static<typeof GetCloakersForSelectionBody>
export const GetCloakersForSelectionBody = Type.Object({
  pageIds: Type.Optional(Type.Array(PageObject.properties.id)),
})

export type GetCloakersForSelectionResponse = Static<typeof GetCloakersForSelectionResponse>
export const GetCloakersForSelectionResponse = Type.Object({
  quantity: Type.Number(),
  cloakers: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
      pagesQuantity: Type.Number(),
      isActiveForSelection: Type.Boolean(),
      missingPages: Type.Object({
        neutralPage: Nullable(
          Type.Object({
            id: Uuid,
            name: Type.String(),
          }),
        ),
        adPage: Nullable(
          Type.Object({
            id: Uuid,
            name: Type.String(),
          }),
        ),
      }),
    }),
  ),
})

export type GetFlowsForSelectionResponse = Static<typeof GetFlowsForSelectionResponse>
export const GetFlowsForSelectionResponse = Type.Object({
  quantity: Type.Number(),
  flows: Type.Array(
    Type.Object({
      id: Uuid,
      name: Type.String(),
    }),
  ),
})

export type GetAssetsForSelectionResponse = Static<typeof GetAssetsForSelectionResponse>
export const GetAssetsForSelectionResponse = Type.Object({
  quantity: Type.Number(),
  assets: Type.Array(AssetsSchema),
})

export type GetOwnerProjectsResponse = Static<typeof GetOwnerProjectsResponse>
export const GetOwnerProjectsResponse = Type.Array(
  Type.Object({
    id: ProjectsSchema.properties.id,
    isAvailableForAffiliation: Type.Boolean(),
  }),
)

export type GetAffiliatedProjectsResponse = Static<typeof GetAffiliatedProjectsResponse>
export const GetAffiliatedProjectsResponse = Type.Array(
  Type.Object({
    id: ProjectsSchema.properties.id,
    isAffiliationActive: Type.Boolean(),
  }),
)
