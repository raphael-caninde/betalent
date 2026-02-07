import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { DateSchema, mockSchema } from '@clickmax/models/base'
import { nanoid } from 'nanoid'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { Env } from '../../util/environment.js'
import { affiliatesDb, apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import {
  affiliateGenerator,
  baseGeneration,
  configGenerator,
} from '../../util/test/mockGenerators.js'
import { fetch, generateConfigMockBody, generateMockResponse } from '../../util/test/mocks.js'

test('it should create a config', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
    offerPayload: { firstOfferPayload, secondOfferPayload },
  } = await generateConfigMockBody()

  const config = await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)
  const affiliationOffersIds = (
    await affiliatesDb
      .selectFrom('Offers')
      .select(['id'])
      .where('Offers.ownerId', '=', ownerId)
      .execute()
  ).map((o) => o.id)

  expect(affiliationOffersIds).include(firstOfferPayload.id)
  expect(affiliationOffersIds).include(secondOfferPayload.id)
  expect(config).to.exist
  expect(config.id).to.exist
  expect(config.config).to.exist
  expect(Object.keys(config.config!)).include('pages')
  expect(Object.keys(config.config!)).include('funnels')
  expect(Object.keys(config.config!)).include('cloakers')
  expect(Object.keys(config.config!)).include('flows')
  expect(config.hash).to.exist
  expect(config.projectId).toBe(body.projectId)
  expect(config.isActive).toBe(body.isActive)
  expect(config.isEditableProject).toBe(body.isEditableProject)
  expect(config.isOnMarketplace).toBe(body.isOnMarketplace)
})
test('it should throw an error if offers are provided, but mainOffer is not provided', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()
  await expect(
    services.affiliationConfig.createOrUpdateConfig(ownerId, { ...body, mainOffer: null }, null),
  ).rejects.toThrowError('Main offer must be provided')
})
test('it should throw an error if offers are provided, but mainOffer does not match any of them', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()

  let mainOffer = randomUUID()
  while (mainOffer === body.mainOffer) mainOffer = randomUUID()

  await expect(
    services.affiliationConfig.createOrUpdateConfig(ownerId, { ...body, mainOffer }, null),
  ).rejects.toThrowError('One of the offers provided must be marked as main')
})
test('it should throw an error if mainOffer is provided, but offers are not', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()

  await expect(
    services.affiliationConfig.createOrUpdateConfig(
      ownerId,
      {
        ...body,
        config: { ...body.config!, offers: [] },
      },
      null,
    ),
  ).rejects.toThrowError('mainOffer exists: config.offers field must be provided')
})
test('it should throw an error if projectId provided does not belong to logged user', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()

  let WRONG_USER_ID = randomUUID()
  while (ownerId === WRONG_USER_ID) WRONG_USER_ID = randomUUID()

  await expect(
    services.affiliationConfig.createOrUpdateConfig(WRONG_USER_ID, body, null),
  ).rejects.toThrowError('no result')
})
test('it should deactivate all offers if config.offers = []', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()

  await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)
  const updatedConfig = await services.affiliationConfig.createOrUpdateConfig(
    ownerId,
    {
      ...body,
      mainOffer: null,
      config: { ...body.config!, offers: [] },
    },
    null,
  )
  const affiliationOffers = await affiliatesDb
    .selectFrom('Offers')
    .selectAll()
    .where('Offers.ownerId', '=', ownerId)
    .where('Offers.configId', '=', updatedConfig.id)
    .execute()

  expect(updatedConfig.config.offers).toStrictEqual([])
  for (const affiliationOffer of affiliationOffers) {
    expect(affiliationOffer.isActive).toBe(false)
  }
})
test('it should deactivate a offer if it is not provided in config.offers', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()

  await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)
  await services.affiliationConfig.createOrUpdateConfig(
    ownerId,
    {
      ...body,
      mainOffer: body.config!.offers[0]?.offerId!,
      config: {
        ...body.config!,
        offers: [
          {
            offerId: body.config!.offers[0]?.offerId!,
            commission: body.config!.offers[0]?.commission!,
          },
        ],
      },
    },
    null,
  )

  const deactivatedOffer = await affiliatesDb
    .selectFrom('Offers')
    .selectAll()
    .where('Offers.id', '=', body.config!.offers[1]?.offerId!)
    .executeTakeFirst()

  expect(deactivatedOffer).to.exist
  expect(deactivatedOffer?.isActive).toBe(false)
})
test('it should update a config', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()

  const config = await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)

  const updatedConfigPayload = {
    projectId: body.projectId,
    description: 'Teste',
    about: 'Teste',
    isActive: !config.isActive,
    isEditableProject: !config.isEditableProject,
    isOnMarketplace: !config.isOnMarketplace,
    config: null,
    mainOffer: null,
    tags: [],
    isManualApproval: true,
    isBuyerDataAllowed: true,
    isNotificationAllowed: true,
    supportEmail: body.supportEmail,
    isGlobalCommissionActive: false,
  }
  const updatedConfig = await services.affiliationConfig.createOrUpdateConfig(
    ownerId,
    updatedConfigPayload,
    null,
  )

  expect(updatedConfig).not.toStrictEqual(config)
  expect(updatedConfig.id).toBe(config.id)
  expect(updatedConfig.hash).toBe(config.hash)
  expect(updatedConfig.description).toBe('Teste')
  expect(updatedConfig.description).not.toBe(config.description)
  expect(updatedConfig.about).toBe('Teste')
  expect(updatedConfig.about).not.toBe(config.about)
  expect(updatedConfig.isActive).toBe(!config.isActive)
  expect(updatedConfig.isEditableProject).toBe(!config.isEditableProject)
  expect(updatedConfig.isOnMarketplace).toBe(!config.isOnMarketplace)
})
test('it should read a config', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = await generateConfigMockBody()

  await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)

  const config = await services.affiliationConfig.getConfigByProjectId(body.projectId)
  expect(config).to.exist
  expect(config.id).to.exist
  expect(config.config).to.exist
  expect(Object.keys(config.config!)).include('pages')
  expect(Object.keys(config.config!)).include('funnels')
  expect(Object.keys(config.config!)).include('cloakers')
  expect(Object.keys(config.config!)).include('flows')
  expect(config.hash).to.exist
  expect(config.projectId).toBe(body.projectId)
  expect(config.isActive).toBe(body.isActive)
  expect(config.isEditableProject).toBe(body.isEditableProject)
  expect(config.isOnMarketplace).toBe(body.isOnMarketplace)
})
test('it should throw error if provide an unknown projectId', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const projectsIds = (await apiDb.selectFrom('Projects').select('Projects.id').execute()).map(
    (p) => p.id,
  )
  let WRONG_PROJECT_ID = randomUUID()
  while (projectsIds.includes(WRONG_PROJECT_ID)) WRONG_PROJECT_ID = randomUUID()

  await expect(
    services.affiliationConfig.getConfigByProjectId(WRONG_PROJECT_ID),
  ).rejects.toThrowError('no result')
})
test('it should duplicate projects, funnels and pages selected in config', async () => {
  const DUPLICATE_PROJECTS_API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects-affiliates`

  //Generating source data
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const configMockBody = await generateConfigMockBody()
  const {
    ownerPayload: { id: ownerId },
    projectPayload,
    affiliatePayload: { id: affiliateId, email },
    configPayload: body,
  } = configMockBody

  // Creating config
  const { id, hash } = await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)
  await affiliatesDb
    .updateTable('Configs')
    .set({ status: 'approved', updatedAt: new Date() })
    .where('Configs.id', '=', id)
    .executeTakeFirst()

  // Mocking fetch request
  const mockResponse = await generateMockResponse(configMockBody)
  fetch.mockReturnValueOncePostRoute(DUPLICATE_PROJECTS_API_URL, mockResponse)

  // Duplication request
  const duplicationByConfig = await services.affiliationConfig.duplicateByConfig(
    affiliateId,
    email,
    hash,
    null,
    'cookie',
  )

  const { duplicatedProject, duplicatedDomain, duplicatedPages, duplicatedFunnels } =
    duplicationByConfig

  expect(duplicationByConfig).toStrictEqual({ ...mockResponse, duplicatedAssets: [] })
  expect(duplicatedProject.name).toEqual(projectPayload.name)
  expect(duplicatedProject.ownerId).toEqual(affiliateId)
  expect(duplicatedDomain.ownerId).toEqual(affiliateId)
  expect(duplicatedDomain.projectId).toEqual(duplicatedProject.id)
  expect(duplicatedDomain.name).toEqual(`${duplicatedProject.slug}.clickmax.localhost`)
  for (const [index, duplicatedPage] of duplicatedPages.entries()) {
    expect(duplicatedPage.projectId).toEqual(duplicatedProject.id)
    expect(duplicatedPage.domainId).toEqual(duplicatedDomain.id)
    expect(duplicatedPage.originalId).toEqual(body.config!.pages[index])
  }
  for (const [index, duplicatedFunnel] of duplicatedFunnels.entries()) {
    expect(duplicatedFunnel.projectId).toEqual(duplicatedProject.id)
    expect(duplicatedFunnel.domainId).toEqual(duplicatedDomain.id)
    expect(duplicatedFunnel.originalId).toEqual(body.config!.funnels[index])
  }
})
test('it should throw an error if affiliate tries to duplicate project twice', async () => {
  const DUPLICATE_PROJECTS_API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects-affiliates`

  //Generating source data
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const configMockBody = await generateConfigMockBody()
  const {
    ownerPayload: { id: ownerId },
    affiliatePayload: { id: affiliateId, email },
    configPayload: body,
  } = configMockBody

  // Creating config
  const { id, hash } = await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)
  await affiliatesDb
    .updateTable('Configs')
    .set({ status: 'approved', updatedAt: new Date() })
    .where('Configs.id', '=', id)
    .executeTakeFirst()

  // Mocking first fetch request
  const firstMockResponse = await generateMockResponse(configMockBody)
  fetch.mockReturnValueOncePostRoute(DUPLICATE_PROJECTS_API_URL, firstMockResponse)

  // First duplication request
  const firstDuplication = await services.affiliationConfig.duplicateByConfig(
    affiliateId,
    email,
    hash,
    null,
    'cookie',
  )

  // Inserting first duplicated project into Projects table
  await apiDb
    .insertInto('Projects')
    .values({ ...firstDuplication.duplicatedProject, deletedAt: null })
    .executeTakeFirstOrThrow()

  // Forbidden duplication
  await expect(
    services.affiliationConfig.duplicateByConfig(affiliateId, email, hash, null, 'cookie'),
  ).rejects.toThrowError('Project already duplicated by this user')
})
test('it should duplicate original project and update config if first duplicated project has been deleted', async () => {
  const DUPLICATE_PROJECTS_API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects-affiliates`

  //Generating source data
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const configMockBody = await generateConfigMockBody()
  const {
    ownerPayload: { id: ownerId },
    affiliatePayload: { id: affiliateId, email },
    configPayload: body,
  } = configMockBody

  // Creating config
  const { id, hash } = await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)
  await affiliatesDb
    .updateTable('Configs')
    .set({ status: 'approved', updatedAt: new Date() })
    .where('Configs.id', '=', id)
    .executeTakeFirst()

  // Mocking first fetch request
  const firstMockResponse = await generateMockResponse(configMockBody)
  fetch.mockReturnValueOncePostRoute(DUPLICATE_PROJECTS_API_URL, firstMockResponse)

  // First duplication request
  const firstDuplication = await services.affiliationConfig.duplicateByConfig(
    affiliateId,
    email,
    hash,
    null,
    'cookie',
  )

  // Inserting first duplicated project into Projects table
  await apiDb
    .insertInto('Projects')
    .values({ ...firstDuplication.duplicatedProject, deletedAt: null, isImported: true })
    .returningAll()
    .executeTakeFirstOrThrow()

  // Deleting first project
  await apiDb
    .updateTable('Projects')
    .set({ deletedAt: mockSchema(DateSchema), updatedAt: new Date() })
    .where('Projects.id', '=', firstDuplication.duplicatedProject.id)
    .returningAll()
    .executeTakeFirstOrThrow()

  // Mocking second fetch request
  const secondMockResponse = await generateMockResponse(configMockBody)
  fetch.mockReturnValueOncePostRoute(DUPLICATE_PROJECTS_API_URL, secondMockResponse)

  // Second duplication request
  const secondDuplication = await services.affiliationConfig.duplicateByConfig(
    affiliateId,
    email,
    hash,
    null,
    'cookie',
  )
  expect(secondDuplication).toStrictEqual({ ...secondMockResponse, duplicatedAssets: [] })
})
test('it should throw an error if fetchProjectDuplication fails', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const {
    ownerPayload: { id: ownerId },
    configPayload: body,
    affiliatePayload: { id: affiliateId, email },
  } = await generateConfigMockBody()
  const config = await services.affiliationConfig.createOrUpdateConfig(ownerId, body, null)
  await expect(
    services.affiliationConfig.duplicateByConfig(
      affiliateId,
      email,
      config.hash,
      null,
      'WRONG_COOKIE',
    ),
  ).rejects.toThrowError('Failed to fetch project duplication')
})
test('it should throw an error if hash is not found', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const affiliateId = randomUUID()
  const email = mockSchema(UsersSchema.properties.email)
  const cookie = 'cookie'
  const hashes = (
    await affiliatesDb
      .selectFrom('Configs')
      .select('Configs.hash')
      .where('Configs.deletedAt', 'is', null)
      .execute()
  ).map((h) => h.hash)
  let hash = nanoid(10)
  while (hashes.some((h) => h === hash)) {
    hash = nanoid(10)
  }
  await expect(
    services.affiliationConfig.duplicateByConfig(affiliateId, email, hash, null, cookie),
  ).rejects.toThrowError('no result')
})

test('it should list all owner projects with active flags', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const NUMBER_OF_PROJECTS = 3
  const { ownerPayload, projectsPayload, offersPayload } = await baseGeneration(NUMBER_OF_PROJECTS)
  for (const [i, project] of projectsPayload!.entries()) {
    await configGenerator(services, ownerPayload.id, project.id, offersPayload![i]!.id)
  }
  const projects = await services.affiliationConfig.getOwnerProjects(ownerPayload.id)

  expect(projects.length).toBe(NUMBER_OF_PROJECTS)
  for (const project of projects) {
    expect(projectsPayload!.map((p) => p.id).includes(project.id))
    expect(project.isAvailableForAffiliation).to.exist
    expect(project.isAvailableForAffiliation).toBeTypeOf('boolean')
  }
})

test("it should throw an error if owner doesn't have any project", async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const NUMBER_OF_PROJECTS = 0
  const { ownerPayload } = await baseGeneration(NUMBER_OF_PROJECTS)
  await expect(services.affiliationConfig.getOwnerProjects(ownerPayload.id)).rejects.toThrowError(
    `Could not find any project configs related to owner with ID ${ownerPayload.id}`,
  )
})

test('it should list all affiliated projects with active flags for logged user', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const NUMBER_OF_PROJECTS = 3
  const { ownerPayload, projectsPayload, offersPayload } = await baseGeneration(NUMBER_OF_PROJECTS)
  const { affiliateUserPayload } = await affiliateGenerator(true, true, true)

  // Creating configs, requesting affiliation and approval
  for (const [i, projectPayload] of projectsPayload!.entries()) {
    const configPayload = await configGenerator(
      services,
      ownerPayload.id,
      projectPayload.id,
      offersPayload![i]!.id,
    )
    await affiliatesDb
      .updateTable('Configs')
      .set({ status: 'approved', updatedAt: new Date() })
      .where('Configs.id', '=', configPayload.id)
      .executeTakeFirst()
    await services.projectAffiliation.createProjectAffiliation(
      affiliateUserPayload!.id!,
      projectPayload.id,
      'Request message',
      null,
    )
    await services.affiliationConfig.upsertDuplicatedProject(
      undefined,
      randomUUID(),
      affiliateUserPayload!.id,
      configPayload.id,
    )
  }

  const affiliatedProjects = await services.affiliationConfig.getAffiliatedProjects(
    affiliateUserPayload!.id!,
  )

  expect(affiliatedProjects.length).toEqual(NUMBER_OF_PROJECTS)
  for (const affiliatedProject of affiliatedProjects) {
    expect(projectsPayload!.map((p) => p.id).includes(affiliatedProject.id))
    expect(affiliatedProject.isAffiliationActive).to.exist
    expect(affiliatedProject.isAffiliationActive).toBeTypeOf('boolean')
  }
})

test("it should throw an error if user doesn't have any affiliated project", async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { affiliateUserPayload: affiliate } = await affiliateGenerator(true, true, true)
  await expect(
    services.affiliationConfig.getAffiliatedProjects(affiliate!.id),
  ).rejects.toThrowError(
    `Could not find any projects related to affiliate with ID ${affiliate!.id}`,
  )
})

test('it should delete a config', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  const configPayload = await configGenerator(
    services,
    ownerPayload.id,
    projectPayload!.id,
    offerPayload!.id,
  )
  const config = await affiliatesDb
    .selectFrom('Configs')
    .select('deletedAt')
    .where('Configs.id', '=', configPayload!.id)
    .executeTakeFirstOrThrow()
  expect(config.deletedAt).toBeNull()

  // Delete
  await services.affiliationConfig.deleteConfig(projectPayload!.id, ownerPayload.id)
  const deleteConfig = await affiliatesDb
    .selectFrom('Configs')
    .select('deletedAt')
    .where('Configs.id', '=', configPayload!.id)
    .executeTakeFirstOrThrow()

  expect(deleteConfig.deletedAt).not.toBeNull()
})
