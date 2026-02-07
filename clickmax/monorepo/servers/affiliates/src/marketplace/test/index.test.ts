import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import type { FullConfigResponse } from '../../configs/models.js'
import { createServices } from '../../services.js'
import { affiliatesDb, apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { generateConfigMockBody } from '../../util/test/mocks.js'
import type { GetMarketplaceProjectResponse } from '../models.js'

test('it should get all data needed for project details view on marketplace', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { configPayload, ownerPayload, projectPayload, offerPayload } =
    await generateConfigMockBody()
  const projectConfig = await services.affiliationConfig.createOrUpdateConfig(
    ownerPayload.id,
    configPayload,
    null,
  )
  const projectData = (await services.marketplace.getMarketplaceProject(
    projectPayload.id,
  )) as GetMarketplaceProjectResponse
  const otherOffers = projectData.otherOffers
  const [otherOffer] = otherOffers.filter((o) => o.name !== projectData.mainOffer!.name)

  expect(projectData).to.exist
  expect(projectData.owner).to.exist
  expect(projectData.project).to.exist
  expect(projectData.mainOffer).to.exist
  expect(projectData.otherOffers).to.exist
  expect(projectData.commissioningRule).to.exist
  expect(projectData.tags).to.exist
  expect(projectData.owner.name).toBe(`${ownerPayload.firstName} ${ownerPayload.lastName}`)
  expect(projectData.owner.about).toBe(projectConfig.about)
  expect(projectData.project.name).toBe(projectPayload.name)
  expect(projectData.project.content).toStrictEqual({
    products: true,
    pages: true,
    funnels: true,
    flows: false,
    cloakers: false,
    assets: false,
  })
  expect(projectData.project.description).toBe(projectConfig.description)
  expect(projectData.project.thumbnail).toBe(projectConfig.thumbnail)
  expect(projectData.mainOffer?.name).toBe(offerPayload.firstOfferPayload.name)
  expect(projectData.mainOffer?.price).toBe(
    offerPayload.firstOfferPayload.newPrice ?? offerPayload.firstOfferPayload.originalPrice,
  )
  expect(projectData.mainOffer?.commission).toBe(
    projectConfig.config.offers.find((o) => o.offerId === offerPayload.firstOfferPayload.id)
      ?.commission,
  )
  expect(otherOffer!.name).toBe(offerPayload.secondOfferPayload.name)
  expect(otherOffer!.price).toBe(
    offerPayload.secondOfferPayload.newPrice ?? offerPayload.secondOfferPayload.originalPrice,
  )
  expect(otherOffer!.commission).toBe(
    projectConfig.config.offers.find((o) => o.offerId === offerPayload.secondOfferPayload.id)
      ?.commission,
  )
  expect(projectData.tags).toStrictEqual(projectConfig.tags)
  expect(projectData.commissioningRule).toBe(projectConfig.commissioningRule)
})
test('it should throw error if provide an unknown projectId', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const projectsIds = (await apiDb.selectFrom('Projects').select('Projects.id').execute()).map(
    (p) => p.id,
  )
  let WRONG_PROJECT_ID = randomUUID()
  while (projectsIds.includes(WRONG_PROJECT_ID)) WRONG_PROJECT_ID = randomUUID()

  await expect(services.marketplace.getMarketplaceProject(WRONG_PROJECT_ID)).rejects.toThrowError(
    'no result',
  )
})
test('it should throw error if a active config is not found', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { configPayload, ownerPayload, projectPayload } = await generateConfigMockBody()

  await services.affiliationConfig.createOrUpdateConfig(
    ownerPayload.id,
    {
      ...configPayload,
      isActive: false,
    },
    null,
  )
  await expect(services.marketplace.getMarketplaceProject(projectPayload.id)).rejects.toThrowError(
    'Could not found active config',
  )
})
test('it should show all active project cards', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const NUMBER_OF_PROJECTS = 5
  const marketplaceProjects: (Awaited<ReturnType<typeof generateConfigMockBody>> & {
    projectConfig: FullConfigResponse
  })[] = []

  for (let i = 0; i < NUMBER_OF_PROJECTS; i++) {
    const payload = await generateConfigMockBody()
    const projectConfig = await services.affiliationConfig.createOrUpdateConfig(
      payload.ownerPayload.id,
      payload.configPayload,
      null,
    )
    await affiliatesDb
      .updateTable('Configs')
      .set({ status: 'approved', updatedAt: new Date() })
      .where('Configs.id', '=', projectConfig.id)
      .executeTakeFirst()
    marketplaceProjects.push({ ...payload, projectConfig })
  }

  const projectCards = await services.marketplace.getMarketplaceProjectCards({
    perPage: 10,
    page: 1,
  })

  expect(projectCards.data).toHaveLength(NUMBER_OF_PROJECTS + 5) // todo: fix
  for (const projectCard of projectCards.data) {
    let mininumCommission = Number.POSITIVE_INFINITY
    const marketplaceProject = marketplaceProjects.find(
      (project) => project.projectPayload.id === projectCard.projectId,
    )
    if (marketplaceProject) {
      for (const offer of marketplaceProject?.configPayload.config?.offers!) {
        const apiOffer =
          marketplaceProject?.offerPayload.firstOfferPayload.id === offer.offerId
            ? marketplaceProject?.offerPayload.firstOfferPayload
            : marketplaceProject?.offerPayload.secondOfferPayload
        const commissionValue =
          ((offer.commission! / 100) * (apiOffer!.newPrice ?? apiOffer!.originalPrice)) / 100
        if (commissionValue < mininumCommission) {
          mininumCommission = commissionValue
        }
      }
      expect(projectCard.ownerName).toBe(
        `${marketplaceProject!.ownerPayload.firstName} ${
          marketplaceProject!.ownerPayload.lastName
        }`,
      )
      expect(projectCard.projectId).toBe(marketplaceProject!.projectPayload.id)
      expect(projectCard.projectName).toBe(marketplaceProject!.projectPayload.name)
      expect(projectCard.content).toStrictEqual({
        products: !!marketplaceProject!.configPayload.config?.offers.length,
        pages: !!marketplaceProject!.projectConfig.config?.pages.length,
        funnels: !!marketplaceProject!.projectConfig.config?.funnels.length,
        flows: !!marketplaceProject!.projectConfig.config?.flows.length,
        cloakers: !!marketplaceProject!.projectConfig.config?.cloakers.length,
        assets: !!marketplaceProject!.projectConfig.config?.assets.length,
      })
      expect(projectCard.offersQuantity).toBe(Object.keys(marketplaceProject!.offerPayload!).length)
      expect(projectCard.thumbnail).toBe(marketplaceProject!.projectConfig.thumbnail)
      expect(projectCard.mininumCommission).toBe(Number(mininumCommission.toFixed(2)))
    }
  }
})

test.todo('it should throw an error if it does not exist any active config', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  await expect(
    services.marketplace.getMarketplaceProjectCards({
      perPage: 10,
      page: 1,
    }),
  ).rejects.toThrowError('Project cards not found for the given criteria')
})
