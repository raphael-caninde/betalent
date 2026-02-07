import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { OfferSchema, ProductSchema } from '@clickmax/models/products'
import { expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { Env } from '../../util/environment.js'
import { apiDb, funnelsDb, productsDb } from '../../util/test/databases.js'
import {
  fetch,
  generateFunnelStructurePayload,
  generateFunnelStructurePayloadWithAnalytics,
  generateWorkflows,
  mockFetchWorkflows,
  updatedWithFetchWorkflows,
} from '../../util/test/mocks.js'
import type { FunnelAnalyticsStructure } from '../models.js'

test('Create funnel structure', async () => {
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

  if (
    funnelStructurePayload.nodes[2]!.type === 'product' &&
    !funnelStructurePayload.nodes[2]!.data.pageId
  ) {
    const productsPayload = [
      mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
      mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
    ]

    await productsDb.insertInto('Products').values(productsPayload).execute()

    if (
      funnelStructurePayload.nodes[1]!.type === 'product' &&
      funnelStructurePayload.nodes[2]!.type === 'product'
    ) {
      const offersPayload = [
        mockSchema(OfferSchema, {
          id: funnelStructurePayload.nodes[1]!.data.offerId,
          ownerId,
          productId: productsPayload[0]!.id,
          deletedAt: null,
          offerSupportEmailId: null,
        }),
        mockSchema(OfferSchema, {
          id: funnelStructurePayload.nodes[2]!.data.offerId,
          ownerId,
          productId: productsPayload[1]!.id,
          deletedAt: null,
          offerSupportEmailId: null,
        }),
      ]
      await productsDb.insertInto('Offers').values(offersPayload).execute()
    }

    // TODO: fix this
    fetch.mockReturnValueOnce({})
  }
  funnelStructure = await services.funnelStructure.createFunnelStructure(
    funnelId,
    'cookie',
    funnelStructurePayload,
    null,
  )
  expect(funnelStructure).toStrictEqual(funnelStructurePayload)
})

test('Get Analytics nodes and edges', async () => {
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

  await apiDb
    .insertInto('Users')
    .values({
      id: ownerId,
      email: `test${randomUUID()}@user`,
      password: 'password',
      firstName: 'Test User',
      lastName: 'Test User',
    })
    .executeTakeFirstOrThrow()

  await apiDb
    .insertInto('Projects')
    .values({
      id: projectId,
      ownerId,
      name: 'Project',
      slug: `project-${randomUUID()}`,
    })
    .executeTakeFirstOrThrow()

  const pageSlugs = [
    `page-${randomUUID()}`,
    `page-${randomUUID()}`,
    `page-${randomUUID()}`,
    `page-${randomUUID()}`,
  ]

  if (
    funnelStructurePayload.nodes[0]!.type === 'traffic' &&
    funnelStructurePayload.nodes[1]!.type === 'product' &&
    funnelStructurePayload.nodes[2]!.type === 'product' &&
    funnelStructurePayload.nodes[4]!.type === 'thankyou'
  ) {
    await apiDb
      .insertInto('Pages')
      .values([
        {
          id: funnelStructurePayload.nodes[0]!.data.pageId!,
          projectId,
          name: 'Page 1',
          type: 'upsell',
          slug: pageSlugs[0]!,
        },
        {
          id: funnelStructurePayload.nodes[1]!.data.pageId!,
          projectId,
          name: 'Page 2',
          type: 'sales',
          slug: pageSlugs[1]!,
        },
        {
          id: funnelStructurePayload.nodes[2]!.data.pageId!,
          projectId,
          name: 'Page 3',
          type: 'sales',
          slug: pageSlugs[2]!,
        },
        {
          id: funnelStructurePayload.nodes[4]!.data.pageId!,
          projectId,
          name: 'Page 4',
          type: 'thankyou',
          slug: pageSlugs[3]!,
        },
      ])
      .executeTakeFirstOrThrow()
  }
  const analytics: FunnelAnalyticsStructure =
    await services.funnelStructure.analyticsStructure(funnelId)

  expect(analytics).toMatchObject({
    nodes: [
      {
        id: funnelStructurePayload.nodes[0]!.id,
        type: 'upsell',
      },
      {
        id: funnelStructurePayload.nodes[1]!.id,
        type: 'sales',
      },
      {
        id: funnelStructurePayload.nodes[2]!.id,
        type: 'sales',
      },
      {
        id: funnelStructurePayload.nodes[4]!.id,
        type: 'thankyou',
      },
    ],
    edges: [
      {
        source: funnelStructurePayload.nodes[0]!.id,
        target: funnelStructurePayload.nodes[2]!.id,
        sourceSlug: pageSlugs[0],
        targetSlug: pageSlugs[2],
      },
      {
        source: funnelStructurePayload.nodes[0]!.id,
        target: funnelStructurePayload.nodes[1]!.id,
        sourceSlug: pageSlugs[0],
        targetSlug: pageSlugs[1],
      },
      {
        source: funnelStructurePayload.nodes[1]!.id,
        target: funnelStructurePayload.nodes[3]!.id,
        sourceSlug: pageSlugs[1],
      },
      {
        source: funnelStructurePayload.nodes[2]!.id,
        target: funnelStructurePayload.nodes[3]!.id,
        sourceSlug: pageSlugs[2],
      },
      {
        source: funnelStructurePayload.nodes[3]!.id,
        target: funnelStructurePayload.nodes[4]!.id,
        targetSlug: pageSlugs[3],
      },
    ],
    pages: [
      {
        id:
          funnelStructurePayload.nodes[0]!.type === 'traffic'
            ? funnelStructurePayload.nodes[0]!.data.pageId!
            : null,
        slug: pageSlugs[0],
        type: 'upsell',
        funnelNodeId: funnelStructurePayload.nodes[0]!.id,
      },
      {
        id:
          funnelStructurePayload.nodes[1]!.type === 'product'
            ? funnelStructurePayload.nodes[1]!.data.pageId!
            : null,
        slug: pageSlugs[1],
        type: 'sales',
        funnelNodeId: funnelStructurePayload.nodes[1]!.id,
      },
      {
        id:
          funnelStructurePayload.nodes[2]!.type === 'product'
            ? funnelStructurePayload.nodes[2]!.data.pageId!
            : null,
        slug: pageSlugs[2],
        type: 'sales',
        funnelNodeId: funnelStructurePayload.nodes[2]!.id,
      },
      {
        id:
          funnelStructurePayload.nodes[4]!.type === 'thankyou'
            ? funnelStructurePayload.nodes[4]!.data.pageId!
            : null,
        slug: pageSlugs[3],
        type: 'thankyou',
        funnelNodeId: funnelStructurePayload.nodes[4]!.id,
      },
    ],
  })
})

// TODO: broken test
test.skip('it should update with workflow changes', async () => {
  const services = createServices(funnelsDb, apiDb, productsDb)
  const funnelId = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()
  const apiUrl = Env.CLICKMAX_FLOWS_API_BASE_URL

  await services.funnels.createFunnel(ownerId, {
    id: funnelId,
    projectId,
  })
  await services.funnelStructure.getFunnelStructure(funnelId)
  const funnelStructurePayload = await generateFunnelStructurePayload()
  if (
    funnelStructurePayload.nodes[2]!.type === 'product' &&
    !funnelStructurePayload.nodes[2]!.data.pageId
  ) {
    const productsPayload = [
      mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
      mockSchema(ProductSchema, { ownerId, projectId, deletedAt: null }),
    ]

    await productsDb.insertInto('Products').values(productsPayload).execute()

    if (
      funnelStructurePayload.nodes[1]!.type === 'product' &&
      funnelStructurePayload.nodes[2]!.type === 'product'
    ) {
      const offersPayload = [
        mockSchema(OfferSchema, {
          id: funnelStructurePayload.nodes[1]!.data.offerId,
          ownerId,
          productId: productsPayload[0]!.id,
          deletedAt: null,
          offerSupportEmailId: null,
        }),
        mockSchema(OfferSchema, {
          id: funnelStructurePayload.nodes[2]!.data.offerId,
          ownerId,
          productId: productsPayload[1]!.id,
          deletedAt: null,
          offerSupportEmailId: null,
        }),
      ]
      await productsDb.insertInto('Offers').values(offersPayload).execute()
    }
  }
  const initialFunnelStructure = await services.funnelStructure.createFunnelStructure(
    funnelId,
    'cookie',
    funnelStructurePayload,
    null,
  )

  const NUMBER_OF_WORKFLOWS_WITH_STEPS = 3
  const newWorkflows = await generateWorkflows(
    funnelStructurePayload.nodes.length,
    NUMBER_OF_WORKFLOWS_WITH_STEPS,
  )
  const newWorkflowIds = newWorkflows.map(({ id }) => id)

  //Changing workflowIds
  funnelStructurePayload.nodes.forEach((node, i) => {
    if (node.type !== 'conditional') node.data.workflowId = newWorkflowIds[i]
  })

  mockFetchWorkflows(newWorkflowIds as [], newWorkflows)

  const finalFunnelStructure = await services.funnelStructure.createFunnelStructure(
    funnelId,
    'cookie',
    funnelStructurePayload,
    null,
  )
  // Test if workflowIds have been correctly changed in nodes
  for (const finalNode of finalFunnelStructure.nodes) {
    const initialNode = initialFunnelStructure.nodes.find((node) => finalNode.id === node.id)
    if (finalNode.type !== 'conditional' && initialNode?.type !== 'conditional') {
      expect(finalNode.data.workflowId).to.not.equal(initialNode?.data.workflowId)
    }
  }
  // Test if workflow steps have been updated
  for (const updatedWorkflow of updatedWithFetchWorkflows) {
    const initialWorkflow = newWorkflows.find((workflow) => updatedWorkflow.id === workflow.id)
    expect(updatedWorkflow.steps).to.not.equal(initialWorkflow?.steps)
    const stepTypeTrigger = initialWorkflow?.steps.find((step) => step.type === 'trigger')
    if (stepTypeTrigger) {
      expect(updatedWorkflow.steps.length).to.equal(initialWorkflow?.steps.length!)
    } else {
      expect(updatedWorkflow.steps.length - initialWorkflow?.steps.length!).to.equal(1)
    }
  }
  // Test if API GET responses (via fetch) are correct
  const workflowReadsResponses = await Promise.all(
    newWorkflowIds.map(async (workflowId) => {
      return await services.funnelStructure.getWorkflow(apiUrl, 'cookie', workflowId, null)
    }),
  )
  expect(workflowReadsResponses).to.deep.equal(newWorkflows)
})
