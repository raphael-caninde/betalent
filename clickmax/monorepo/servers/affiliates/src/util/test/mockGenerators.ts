import { AffiliationSchema } from '@clickmax/models/affiliates'
import { ProjectsSchema, UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { SellerSchema } from '@clickmax/models/payments'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import type { Static } from '@sinclair/typebox'
import type { AffiliateDashboardService } from '../../affiliateDashboard/services.js'
import type { AffiliationService } from '../../affiliations/services.js'
import { CreateOrUpdateConfigBody } from '../../configs/models.js'
import type { AffiliationConfigService } from '../../configs/services.js'
import type { ExternalService } from '../../external/services.js'
import type { MarketplaceService } from '../../marketplace/services.js'
import type { AffiliationOfferService } from '../../offers/services.js'
import type { ProjectAffiliationService } from '../../projectAffiliations/services.js'
import { affiliatesDb, apiDb, paymentsDb, productsDb } from './databases.js'

const ownerGenerator = async () => {
  const ownerPayload = mockSchema(UsersSchema)
  try {
    await apiDb.insertInto('Users').values(ownerPayload).execute()
  } catch (_error) {}
  return ownerPayload
}

const projectGenerator = async (
  ownerId: string,
  createdAt = new Date(Date.now()).toISOString(),
  deletedAt: Date | null = null,
) => {
  const projectPayload = mockSchema(ProjectsSchema, {
    slug: `${Math.random().toString(36).substring(2, 15)}-${Date.now()}`,
    ownerId,
    createdAt,
    deletedAt,
    active: true,
    isImported: false,
  })
  await apiDb.insertInto('Projects').values(projectPayload).execute()
  return projectPayload
}

const productGenerator = async (
  ownerId: string,
  projectId: string,
  name = mockSchema(ProductSchema.properties.name),
) => {
  const productPayload = mockSchema(ProductSchema, {
    name,
    ownerId,
    projectId,
  })
  try {
    await productsDb.insertInto('Products').values(productPayload).execute()
  } catch (_error) {}
  return productPayload
}

const offerGenerator = async (
  ownerId: string,
  productId: string,
  id = mockSchema(OfferSchema.properties.id),
  name = mockSchema(OfferSchema.properties.name),
  deletedAt: Date | null = null,
) => {
  const offerPayload = mockSchema(OfferSchema, {
    ownerId,
    productId,
    id,
    name,
    deletedAt,
    status: 'approved',
    offerSupportEmailId: null,
  })
  await productsDb.insertInto('Offers').values(offerPayload).execute()
  return offerPayload
}

const affiliateGenerator = async (isSeller = true, isRegistered = true, saveOnDb = false) => {
  let affiliateUserPayload: Static<typeof UsersSchema> | null = null
  let affiliateSellerPayload: Static<typeof SellerSchema> | null = null
  let email = mockSchema(UsersSchema.properties.email)

  if (isRegistered) {
    affiliateUserPayload = mockSchema(UsersSchema)
    const { id, firstName, lastName } = affiliateUserPayload
    email = affiliateUserPayload.email
    await apiDb.insertInto('Users').values(affiliateUserPayload).execute()
    if (isSeller) {
      affiliateSellerPayload = mockSchema(SellerSchema, {
        id,
        firstName,
        lastName,
        email,
      })
      await paymentsDb.insertInto('Sellers').values(affiliateSellerPayload).execute()
    }
  }
  const status =
    isSeller && isRegistered
      ? 'active'
      : !isSeller && isRegistered
        ? 'pending_seller'
        : 'pending_registration'
  const affiliationCreationPayload = {
    commission: mockSchema(AffiliationSchema.properties.commission),
    email,
    status,
  }
  if (saveOnDb)
    await affiliatesDb
      .insertInto('Affiliations')
      .values(
        mockSchema(AffiliationSchema, {
          ...affiliationCreationPayload,
          affiliateId: affiliateUserPayload!.id,
        }),
      )
      .execute()
  return { affiliateUserPayload, affiliateSellerPayload, affiliationCreationPayload }
}

const baseGeneration = async (numberOfProjects = 1) => {
  const ownerPayload = await ownerGenerator()
  const projectsPayload = []
  const productsPayload = []
  const offersPayload = []
  for (let i = 0; i < numberOfProjects; i++) {
    const projectPayload = await projectGenerator(ownerPayload.id)
    projectsPayload.push(projectPayload)
    const productPayload = await productGenerator(ownerPayload.id, projectPayload.id)
    productsPayload.push(productPayload)
    const offerPayload = await offerGenerator(ownerPayload.id, productPayload.id)
    offersPayload.push(offerPayload)
  }
  return numberOfProjects === 1
    ? {
        ownerPayload,
        projectPayload: projectsPayload[0],
        productPayload: productsPayload[0],
        offerPayload: offersPayload[0],
      }
    : {
        ownerPayload,
        projectsPayload,
        productsPayload,
        offersPayload,
      }
}

interface Services {
  affiliation: AffiliationService
  affiliationOffer: AffiliationOfferService
  affiliationConfig: AffiliationConfigService
  external: ExternalService
  marketplace: MarketplaceService
  affiliateDashboard: AffiliateDashboardService
  projectAffiliation: ProjectAffiliationService
}

const configGenerator = async (
  services: Services,
  ownerId: string,
  projectId: string,
  mainOffer: string,
  offers = [{ offerId: mainOffer, commission: 10 }],
  cloakers = [],
  flows = [],
  funnels = [],
  pages = [],
  assets = [],
) => {
  const config = await services.affiliationConfig.createOrUpdateConfig(
    ownerId,
    {
      ...mockSchema(CreateOrUpdateConfigBody),
      isActive: true,
      isOnMarketplace: true,
      isManualApproval: true,
      projectId,
      mainOffer,
      config: {
        offers,
        cloakers,
        flows,
        funnels,
        pages,
        assets,
      },
    },
    null,
  )
  await affiliatesDb
    .updateTable('Configs')
    .set({ status: 'approved', updatedAt: new Date() })
    .where('Configs.id', '=', config.id)
    .executeTakeFirst()
  return config
}

export {
  ownerGenerator,
  projectGenerator,
  productGenerator,
  offerGenerator,
  affiliateGenerator,
  configGenerator,
  baseGeneration,
}
