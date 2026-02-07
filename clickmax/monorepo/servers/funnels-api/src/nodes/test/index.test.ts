import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, funnelsDb, productsDb } from '../../util/test/databases.js'
import { generateFunnelStructurePayload } from '../../util/test/mocks.js'

test('Get nodes', async () => {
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

  let funnelStructure = await services.funnelStructure.getFunnelStructure(funnelId)
  expect(funnelStructure).toStrictEqual({
    nodes: [],
    edges: [],
  })

  const funnelStructurePayload = await generateFunnelStructurePayload()

  funnelStructure = await services.funnelStructure.createFunnelStructure(
    funnelId,
    'cookie',
    funnelStructurePayload,
    null,
  )

  expect(funnelStructure).toStrictEqual(funnelStructure)

  const nodes = await services.nodes.getNodes(funnelId)

  expect(nodes[0]).toStrictEqual(
    expect.objectContaining({
      id: funnelStructure.nodes[0]!.id,
      funnelId,
      parentNodeId: funnelStructure.nodes[0]!.data.parentNode || null,
      conditionIds:
        funnelStructure.nodes[0]!.type === 'conditional'
          ? funnelStructure.nodes[0]!.data.conditions
          : [],
      offerId:
        funnelStructure.nodes[0]!.type === 'product'
          ? funnelStructure.nodes[0]!.data.offerId
          : null,
      type: funnelStructure.nodes[0]!.type,
      ...(funnelStructure.nodes[0]!.type === 'product' && {
        handle: funnelStructure.nodes[0]!.data.type,
      }),
      position: funnelStructure.nodes[0]!.position,
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    }),
  )
})
