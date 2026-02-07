import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { Env } from '../../util/environment.js'
import { affiliatesDb, apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import { configGenerator } from '../../util/test/mockGenerators.js'
import { fetch, generateConfigMockBody, generateMockResponse } from '../../util/test/mocks.js'

test('it should return all funnels links and original project info related to an imported project ID', async () => {
  const DUPLICATE_PROJECTS_API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects-affiliates`
  const BASE_DELETE_PROJECT_API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects`
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)

  // Get source data
  const configMockBody = await generateConfigMockBody(true)
  const {
    ownerPayload: { id: ownerId, firstName, lastName },
    configPayload: body,
    affiliatePayload: { id: affiliateId, email },
  } = configMockBody

  const configPayload = await configGenerator(
    services,
    ownerId,
    body.projectId,
    body.config.offers[0]!.offerId,
  )

  await affiliatesDb
    .updateTable('Configs')
    .set({ status: 'approved', updatedAt: new Date() })
    .where('Configs.id', '=', configPayload.id)
    .executeTakeFirst()

  // Duplicating project
  const mockResponse = await generateMockResponse(configMockBody)
  fetch.mockReturnValueOncePostRoute(DUPLICATE_PROJECTS_API_URL, mockResponse)
  fetch.mockReturnValueOnceDeleteRoute(BASE_DELETE_PROJECT_API_URL, { ok: true })
  const duplicationByConfig = await services.affiliationConfig.duplicateByConfig(
    affiliateId,
    email,
    configPayload.hash,
    null,
    'cookie',
  )

  const duplicatedProject = await apiDb
    .insertInto('Projects')
    .values(duplicationByConfig.duplicatedProject)
    .returningAll()
    .executeTakeFirstOrThrow()
  const duplicatedDomain = await apiDb
    .insertInto('Domains')
    .values(duplicationByConfig.duplicatedDomain)
    .returningAll()
    .executeTakeFirstOrThrow()
  const duplicatedFunnels = await apiDb
    .insertInto('Funnels')
    .values(duplicationByConfig.duplicatedFunnels)
    .returningAll()
    .execute()

  // Get original project info
  const { funnelsLinks, originalProjectInfo } =
    await services.affiliateDashboard.getImportedProjectInfo(affiliateId, duplicatedProject.id)

  const duplicated0 = duplicatedFunnels.find((f) => f.id === funnelsLinks[0]?.id)!
  const duplicated1 = duplicatedFunnels.find((f) => f.id === funnelsLinks[1]?.id)!

  expect(funnelsLinks[0]).toHaveProperty('id')
  expect(funnelsLinks[0]).toHaveProperty('name')
  expect(funnelsLinks[0]).toHaveProperty('link')
  expect(funnelsLinks[0]?.id).toBe(duplicated0?.id)
  expect(funnelsLinks[0]?.name).toBe(duplicated0?.name)
  expect(funnelsLinks[0]?.link).toBe(`https://${duplicatedDomain.name}/${duplicated0!.path}`)
  expect(funnelsLinks[1]).toHaveProperty('id')
  expect(funnelsLinks[1]).toHaveProperty('name')
  expect(funnelsLinks[1]).toHaveProperty('link')
  expect(funnelsLinks[1]?.id).toBe(duplicated1?.id)
  expect(funnelsLinks[1]?.name).toBe(duplicated1?.name)
  expect(funnelsLinks[1]?.link).toBe(`https://${duplicatedDomain.name}/${duplicated1!.path}`)
  expect(originalProjectInfo).toHaveProperty('isActive')
  expect(originalProjectInfo).toHaveProperty('ownerName')
  expect(originalProjectInfo).toHaveProperty('commission')
  expect(originalProjectInfo.isActive).toBe(body.isActive)
  // todo: fix
  // expect(originalProjectInfo.commission).toBe(
  //   body.config?.offers.find(({ offerId }) => offerId === body.mainOffer)?.commission,
  // )
  expect(originalProjectInfo.ownerName).toBe(`${firstName} ${lastName}`)
})

test('it should throw an error if could not find any funnel', async () => {
  const DUPLICATE_PROJECTS_API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects-affiliates`
  const BASE_DELETE_PROJECT_API_URL = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}/projects`
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const configMockBody = await generateConfigMockBody(false)
  const {
    affiliatePayload: { id: affiliateId, email },
    ownerPayload: { id: ownerId },
    configPayload: body,
  } = configMockBody

  const configPayload = await configGenerator(
    services,
    ownerId,
    body.projectId,
    body.config.offers[0]!.offerId,
  )

  await affiliatesDb
    .updateTable('Configs')
    .set({ status: 'approved', updatedAt: new Date() })
    .where('Configs.id', '=', configPayload.id)
    .executeTakeFirst()
  const mockResponse = await generateMockResponse(configMockBody)
  fetch.mockReturnValueOncePostRoute(DUPLICATE_PROJECTS_API_URL, mockResponse)
  fetch.mockReturnValueOnceDeleteRoute(BASE_DELETE_PROJECT_API_URL, { ok: true })
  const duplicationByConfig = await services.affiliationConfig.duplicateByConfig(
    affiliateId,
    email,
    configPayload.hash,
    null,
    'cookie',
  )
  const { duplicatedProject } = duplicationByConfig
  const importedProject = await services.affiliateDashboard.getImportedProjectInfo(
    affiliateId,
    duplicatedProject.id,
  )
  expect(importedProject.funnelsLinks).toHaveLength(0)
  // todo: fix
  // expect(importedProject.productsHashes).toHaveLength(body.config?.offers?.length || 0)
})
