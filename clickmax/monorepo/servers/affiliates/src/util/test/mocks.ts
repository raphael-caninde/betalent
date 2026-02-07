import { randomUUID } from 'node:crypto'
import { AffiliationSchema } from '@clickmax/models/affiliates'
import { ProjectsSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import type { Static } from '@sinclair/typebox'
import fetchMock from 'fetch-mock'
import { DomainApiResponse, FunnelObject, PageObject } from '../../configs/models.js'
import { convertUrlToRegex } from '../convertUrlToRegex.js'
import { Env } from '../environment.js'
import { affiliatesDb, apiDb } from './databases.js'
import {
  affiliateGenerator,
  baseGeneration,
  offerGenerator,
  ownerGenerator,
  productGenerator,
  projectGenerator,
} from './mockGenerators.js'

export const fetch = {
  mockReturnValueOncePostRoute: (url: string, response: any) => {
    fetchMock.postOnce(url, response, { overwriteRoutes: false })
    return fetch
  },
  mockReturnValueOnceDeleteRoute: (url: string, response: any) => {
    fetchMock.deleteOnce(convertUrlToRegex(url), response, { overwriteRoutes: false })
    return fetch
  },
}

export const generateMocks = async () => {
  const { ownerPayload, offerPayload } = await baseGeneration()

  //Active affiliate
  const { affiliationCreationPayload: firstAffiliationPayload } = await affiliateGenerator()

  //Pending Seller affiliate
  const { affiliationCreationPayload: secondAffiliationPayload } = await affiliateGenerator(false)

  //Pending Registration affiliate
  const { affiliationCreationPayload: thirdAffiliationPayload } = await affiliateGenerator(
    false,
    false,
  )

  return {
    ownerId: ownerPayload.id,
    dto: {
      offerId: offerPayload!.id,
      affiliationsPayload: [
        firstAffiliationPayload,
        secondAffiliationPayload,
        thirdAffiliationPayload,
      ],
    },
  }
}

export const generateAffiliatedProductsMocks = async () => {
  const { id: ownerId } = await ownerGenerator()
  const { id: projectId } = await projectGenerator(ownerId)

  //Products and Offers
  const NUMBER_OF_PRODUCTS_AND_OFFERS = 3
  const products = []
  const offers = []
  for (let i = 0; i < NUMBER_OF_PRODUCTS_AND_OFFERS; i++) {
    const productPayload = await productGenerator(ownerId, projectId)
    const offerPayload = await offerGenerator(ownerId, productPayload.id)
    products.push(productPayload)
    offers.push(offerPayload)
  }

  // Clickmax and Outsider
  const outsiderProductMock = await productGenerator(Env.CLICKMAX_OWNER_ID, projectId, 'Outsider')
  products.push(outsiderProductMock)

  const outsiderOfferMock = await offerGenerator(
    Env.CLICKMAX_OWNER_ID,
    outsiderProductMock.id,
    Env.OUTSIDER_OFFER_ID,
    'Outsider',
  )
  offers.push(outsiderOfferMock)

  //Active affiliate
  const { affiliateUserPayload, affiliationCreationPayload } = await affiliateGenerator()
  const affiliationsPayload = []
  for (let i = 0; i < NUMBER_OF_PRODUCTS_AND_OFFERS; i++) {
    affiliationsPayload.push({
      commission: mockSchema(AffiliationSchema.properties.commission),
      email: affiliationCreationPayload.email,
    })
  }

  return {
    ownerId,
    affiliateId: affiliateUserPayload!.id,
    email: affiliateUserPayload!.email,
    projectId,
    products,
    offers: offers.filter((offer) => offer.id !== Env.OUTSIDER_OFFER_ID),
    affiliationsPayload,
  }
}

export const generateAffiliationsMocks = async () => {
  const { ownerPayload, offerPayload } = await baseGeneration()

  //Active affiliate
  const { affiliateUserPayload } = await affiliateGenerator()
  const affiliateOffer = await affiliatesDb
    .insertInto('Offers')
    .values({
      id: offerPayload!.id,
      ownerId: ownerPayload.id,
      commission: mockSchema(AffiliationSchema.properties.commission),
      hash: mockSchema(AffiliationSchema.properties.hash),
      isActive: true,
    })
    .returningAll()
    .executeTakeFirst()
  return {
    affiliateOffer: affiliateOffer!,
    affiliateId: affiliateUserPayload!.id,
    email: affiliateUserPayload!.email,
  }
}

export const generateEventMocks = async () => {
  // Initial register ('pending_seller')
  const { affiliateUserPayload, affiliationCreationPayload } = await affiliateGenerator(false)

  const { id, firstName, lastName, email } = affiliateUserPayload!
  await affiliatesDb
    .insertInto('Affiliations')
    .values(mockSchema(AffiliationSchema, { ...affiliationCreationPayload, affiliateId: id }))
    .execute()

  // Event Dispatched
  const mockEventData = {
    id,
    firstName,
    lastName,
    email,
  }
  return mockEventData
}

export const generateConfigMockBody = async (isFunnelsIncluded = false) => {
  const DEFAULT_COMMISSION = 30
  const ownerPayload = await ownerGenerator()
  const projectPayload = await projectGenerator(ownerPayload.id)
  const { id: firstProductId } = await productGenerator(ownerPayload.id, projectPayload.id)
  const { id: secondProductId } = await productGenerator(ownerPayload.id, projectPayload.id)
  const firstOfferPayload = await offerGenerator(ownerPayload.id, firstProductId)
  const secondOfferPayload = await offerGenerator(ownerPayload.id, secondProductId)

  //Active affiliate
  const { affiliateUserPayload } = await affiliateGenerator(true, true, true)

  let domainPayload: Static<typeof DomainApiResponse> | null = null
  const funnelsPayload: Static<typeof FunnelObject>[] = []
  if (isFunnelsIncluded) {
    // Domain
    domainPayload = mockSchema(DomainApiResponse, {
      ownerId: ownerPayload.id,
      projectId: projectPayload.id,
      status: 'connected',
      origin: 'clickmax',
      deletedAt: null,
      pageId: null,
    })
    // Funnels
    const firstFunnelPayload = mockSchema(FunnelObject, {
      projectId: projectPayload.id,
      domainId: domainPayload!.id,
      active: true,
      deletedAt: null,
      timesShared: 0,
      courseId: null,
      originalId: null,
      name: 'a',
      startNodeId: null,
      path: 'path1',
    })
    const secondFunnelPayload = mockSchema(FunnelObject, {
      projectId: projectPayload.id,
      domainId: domainPayload!.id,
      active: true,
      deletedAt: null,
      timesShared: 0,
      courseId: null,
      name: 'b',
      originalId: null,
      startNodeId: null,
      path: 'path2',
    })
    funnelsPayload.push(firstFunnelPayload, secondFunnelPayload)
    await apiDb.insertInto('Domains').values(domainPayload!).execute()
    await apiDb.insertInto('Funnels').values(firstFunnelPayload).execute()
    await apiDb.insertInto('Funnels').values(secondFunnelPayload).execute()
  }

  const configPayload = {
    projectId: projectPayload.id,
    about: 'About',
    description: 'Description',
    config: {
      offers: [
        {
          offerId: firstOfferPayload.id,
          commission: DEFAULT_COMMISSION,
        },
        {
          offerId: secondOfferPayload.id,
          commission: DEFAULT_COMMISSION,
        },
      ],
      pages: [randomUUID(), randomUUID()],
      funnels: [
        isFunnelsIncluded ? funnelsPayload[0]?.id! : randomUUID(),
        isFunnelsIncluded ? funnelsPayload[1]?.id! : randomUUID(),
      ],
      flows: [],
      cloakers: [],
      assets: [],
    },
    mainOffer: firstOfferPayload.id,
    isActive: true,
    isEditableProject: false,
    isOnMarketplace: true,
    tags: [randomUUID(), randomUUID()],
    isManualApproval: true,
    isBuyerDataAllowed: true,
    isNotificationAllowed: true,
    supportEmail: 'test@test.com',
    isGlobalCommissionActive: false,
  }
  return {
    ownerPayload,
    projectPayload,
    offerPayload: { firstOfferPayload, secondOfferPayload },
    affiliatePayload: affiliateUserPayload!,
    configPayload,
    domainPayload: isFunnelsIncluded ? domainPayload : null,
    funnelsPayload: {
      firstFunnelPayload: isFunnelsIncluded ? funnelsPayload[0] : null,
      secondFunnelPayload: isFunnelsIncluded ? funnelsPayload[1] : null,
    },
  }
}

export const generateMockResponse = async (
  body: Awaited<ReturnType<typeof generateConfigMockBody>>,
) => {
  const { projectPayload, affiliatePayload, configPayload } = body
  const duplicatedProject = mockSchema(ProjectsSchema, {
    name: projectPayload.name,
    ownerId: affiliatePayload!.id,
    createdAt: new Date(Date.now()).toISOString(),
    deletedAt: null as Date | null,
  })
  const duplicatedDomain: Static<typeof DomainApiResponse> = mockSchema(DomainApiResponse, {
    ownerId: affiliatePayload!.id,
    projectId: duplicatedProject.id,
    name: `${duplicatedProject.slug}.clickmax.localhost`,
    status: 'connected',
    origin: 'clickmax',
    deletedAt: null,
    pageId: null,
    createdAt: new Date(Date.now()).toISOString(),
  })
  const duplicatedPages = configPayload.config!.pages.map((pageId: string) =>
    mockSchema(PageObject, {
      projectId: duplicatedProject.id,
      domainId: duplicatedDomain.id,
      originalId: pageId,
      createdAt: new Date(Date.now()).toISOString(),
    }),
  )
  const duplicatedFunnels = configPayload.config!.funnels.map((funnelId: string) =>
    mockSchema(FunnelObject, {
      projectId: duplicatedProject.id,
      domainId: duplicatedDomain.id,
      originalId: funnelId,
      active: true,
      deletedAt: null,
      timesShared: 0,
      courseId: null,
      startNodeId: null,
      path: mockSchema(FunnelObject.properties.path),
      createdAt: new Date(Date.now()).toISOString(),
    }),
  )
  return {
    duplicatedProject,
    duplicatedDomain,
    duplicatedPages,
    duplicatedFunnels,
  }
}
