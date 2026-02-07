import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { affiliatesDb, apiDb, paymentsDb, productsDb } from '../../util/test/databases.js'
import {
  affiliateGenerator,
  baseGeneration,
  configGenerator,
} from '../../util/test/mockGenerators.js'

test('it should create a project affiliation', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  const { affiliateUserPayload } = await affiliateGenerator(true, true, true)
  const requestMessage = 'Test request message'

  await configGenerator(services, ownerPayload.id, projectPayload!.id, offerPayload!.id)
  const projectAffiliation = await services.projectAffiliation.createProjectAffiliation(
    affiliateUserPayload!.id,
    projectPayload!.id,
    requestMessage,
    null,
  )

  expect(projectAffiliation).to.exist
  expect(projectAffiliation.id).to.exist
  expect(projectAffiliation.affiliateId).toBe(affiliateUserPayload!.id)
  expect(projectAffiliation.projectId).toBe(projectPayload!.id)
  expect(projectAffiliation.ownerId).toBe(ownerPayload.id)
  expect(projectAffiliation.requestMessage).toBe(requestMessage)
  expect(projectAffiliation.ownerApprovalStatus).toBe('pending')
  expect(projectAffiliation.email).toBe(affiliateUserPayload!.email)
  expect(projectAffiliation.affiliateName).toBe(
    `${affiliateUserPayload!.firstName} ${affiliateUserPayload!.lastName}`,
  )
})

test('it should throw an error if a project affiliation is already created', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  const { affiliateUserPayload } = await affiliateGenerator(true, true, true)
  const requestMessage = 'Test request message'

  await configGenerator(services, ownerPayload.id, projectPayload!.id, offerPayload!.id)
  await services.projectAffiliation.createProjectAffiliation(
    affiliateUserPayload!.id,
    projectPayload!.id,
    requestMessage,
    null,
  )
  await expect(
    services.projectAffiliation.createProjectAffiliation(
      affiliateUserPayload!.id,
      projectPayload!.id,
      requestMessage,
      null,
    ),
  ).rejects.toThrowError('Pending/approved affiliation request already exists for this user')
})

test('it should update owner approval status', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  await configGenerator(services, ownerPayload.id, projectPayload!.id, offerPayload!.id)
  const { affiliateUserPayload } = await affiliateGenerator(true, true, true)
  const requestMessage = 'Test request message'
  const projectAffiliation = await services.projectAffiliation.createProjectAffiliation(
    affiliateUserPayload!.id,
    projectPayload!.id,
    requestMessage,
    null,
  )
  await services.projectAffiliation.updateApprovalStatus(
    ownerPayload.id,
    affiliateUserPayload!.id,
    projectPayload!.id,
    'refused',
    'cookie',
    null,
  )
  const projectAffiliationUpdated = await affiliatesDb
    .selectFrom('ProjectAffiliations')
    .select('ProjectAffiliations.ownerApprovalStatus')
    .where('id', '=', projectAffiliation.id)
    .executeTakeFirstOrThrow()
  expect(projectAffiliationUpdated.ownerApprovalStatus).toBe('refused')
})

test('it should throw an error if is not found a project with data provided', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  await configGenerator(services, ownerPayload.id, projectPayload!.id, offerPayload!.id)
  const { affiliateUserPayload } = await affiliateGenerator(true, true, true)
  const projects = (await apiDb.selectFrom('Projects').select('Projects.id').execute()).map(
    (p) => p.id,
  )
  let WRONG_PROJECT_ID = randomUUID()
  while (projects.includes(WRONG_PROJECT_ID)) {
    WRONG_PROJECT_ID = randomUUID()
  }
  await expect(
    services.projectAffiliation.updateApprovalStatus(
      ownerPayload.id,
      affiliateUserPayload!.id,
      WRONG_PROJECT_ID,
      'approved',
      'cookie',
      null,
    ),
  ).rejects.toThrowError('no result')
})

test('it should throw an error if is provided the same status', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  await configGenerator(services, ownerPayload.id, projectPayload!.id, offerPayload!.id)
  const { affiliateUserPayload } = await affiliateGenerator(true, true, true)
  await services.projectAffiliation.createProjectAffiliation(
    affiliateUserPayload!.id,
    projectPayload!.id,
    'Teste',
    null,
  )
  await expect(
    services.projectAffiliation.updateApprovalStatus(
      ownerPayload.id,
      affiliateUserPayload!.id,
      projectPayload!.id,
      'pending',
      'cookie',
      null,
    ),
  ).rejects.toThrowError('Approval status is already: pending')
})

test('it should list all pending requests', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  await configGenerator(services, ownerPayload.id, projectPayload!.id, offerPayload!.id)
  const NUMBER_OF_AFFILIATION_REQUESTS = 5
  const page = 1
  const perPage = 10
  const affiliates = []
  for (let i = 0; i < NUMBER_OF_AFFILIATION_REQUESTS; i++) {
    const { affiliateUserPayload } = await affiliateGenerator(true, true, true)
    affiliates.push(affiliateUserPayload!)
    await services.projectAffiliation.createProjectAffiliation(
      affiliateUserPayload!.id,
      projectPayload!.id,
      'Teste',
      null,
    )
  }
  const { data, meta } = await services.projectAffiliation.getPendingRequests(
    ownerPayload.id,
    'asc',
    {
      page,
      perPage,
    },
  )
  expect(data).to.exist
  expect(data.length === NUMBER_OF_AFFILIATION_REQUESTS || data.length === perPage).toBe(true)
  for (const item of data) {
    expect(
      affiliates.map((a) => `${a.firstName} ${a.lastName}`).includes(item?.affiliateName),
    ).toBe(true)
    expect(affiliates.map((a) => a.email).includes(item?.email)).toBe(true)
    expect(projectPayload!.name).toBe(item.projectName)
  }
  expect(meta.countItens).toBe(NUMBER_OF_AFFILIATION_REQUESTS)
  expect(meta.perPage).toBe(perPage)
  expect(meta.countPages).toBe(Math.floor(NUMBER_OF_AFFILIATION_REQUESTS / perPage) + 1)
})

test('it should throw an error if there is not any pending affiliation', async () => {
  const services = createServices(affiliatesDb, paymentsDb, productsDb, apiDb)
  const { ownerPayload, projectPayload, offerPayload } = await baseGeneration()
  await configGenerator(services, ownerPayload.id, projectPayload!.id, offerPayload!.id)
  const page = 1
  const perPage = 10
  await expect(
    services.projectAffiliation.getPendingRequests(ownerPayload.id, 'asc', {
      page,
      perPage,
    }),
  ).rejects.toThrowError('Could not find any pending project affiliation for this user')
})
