import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { apiDb, funnelsDb, productsDb } from '../../util/test/databases.js'
import { generateFunnelStructurePayloadWithAnalytics } from '../../util/test/mocks.js'

test('Get edges', async () => {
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

  const funnelStructurePayload = await generateFunnelStructurePayloadWithAnalytics()

  funnelStructure = await services.funnelStructure.createFunnelStructure(
    funnelId,
    'cookie',
    funnelStructurePayload,
    null,
  )

  expect(funnelStructure).toStrictEqual(funnelStructure)

  const edges = await services.edges.getEdges(funnelId)

  expect(edges[0]).toStrictEqual(
    expect.objectContaining({
      id: funnelStructure.edges[0]!.id,
      fromNodeId: funnelStructure.edges[0]!.source,
      toNodeId: funnelStructure.edges[0]!.target,
      type: funnelStructure.edges[0]!.type,
      ...(funnelStructure.edges[0]!.data.type && { handle: funnelStructure.edges[0]!.data.type }),
      configs: {
        targetHandle: funnelStructure.edges[0]!.targetHandle,
        sourceHandle: funnelStructure.edges[0]!.sourceHandle,
      },
      createdAt: expect.any(Date),
      updatedAt: expect.any(Date),
      deletedAt: null,
    }),
  )
})

test('Update edge', async () => {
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

  const funnelStructurePayload = await generateFunnelStructurePayloadWithAnalytics()

  funnelStructure = await services.funnelStructure.createFunnelStructure(
    funnelId,
    'cookie',
    funnelStructurePayload,
    null,
  )

  expect(funnelStructure).toStrictEqual(funnelStructure)

  const pageId =
    funnelStructure.nodes[1]?.type !== 'conditional' ? funnelStructure.nodes[1]!.data.pageId! : null

  const updatedEdge = await services.edges.updateEdge(pageId!)

  expect(updatedEdge).toStrictEqual({ ok: true })
})
