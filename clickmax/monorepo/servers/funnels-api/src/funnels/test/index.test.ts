import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, funnelsDb, productsDb } from '../../util/test/databases.js'
import { generateFunnelStructurePayload } from '../../util/test/mocks.js'

test('Create funnel', async () => {
  const services = createServices(funnelsDb, apiDb, productsDb)

  const funnelId = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()

  const funnel = await services.funnels.createFunnel(ownerId, {
    id: funnelId,
    projectId,
  })

  expect(funnel).toStrictEqual({
    id: funnelId,
    ownerId,
    projectId,
    updatedAt: expect.any(Date),
    createdAt: expect.any(Date),
    deletedAt: null,
  })
})

test('Delete funnel', async () => {
  const services = createServices(funnelsDb, apiDb, productsDb)

  const funnelId = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()

  const funnel = await services.funnels.createFunnel(ownerId, {
    id: funnelId,
    projectId,
  })

  const funnelStructurePayload = await generateFunnelStructurePayload()

  await services.funnelStructure.createFunnelStructure(
    funnelId,
    'cookie',
    funnelStructurePayload,
    null,
  )

  expect(funnel).toStrictEqual({
    id: funnelId,
    ownerId,
    projectId,
    updatedAt: expect.any(Date),
    createdAt: expect.any(Date),
    deletedAt: null,
  })

  const response = await services.funnels.deleteFunnel(funnelId)

  expect(response.ok).toBe(true)
})
