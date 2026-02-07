import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  crmDb,
  flowsDb,
  funnelsDb,
  hermesDb,
  productsDb,
} from '../../util/test/databases.js'
import { createTestFastifyInstance } from '../../util/test/fastify.js'
import { TemplatelessFlowsMode } from '../models.js'

describe('list flows', () => {
  test('should be able to list a flows', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const ownerId = randomUUID()
    const projectId = randomUUID()

    const category = 'cobranca'
    const name = 'flow test'

    const flow = await services.flows.createFlow({ name, category, projectId }, ownerId)

    const result = await services.flows.listFlows(
      {
        page: 1,
        perPage: 10,
        modes: [],
        orderBy: 'createdAt',
        orderByMode: 'desc',
      },
      ownerId,
      false,
    )

    expect(result.data).toHaveLength(1)
    expect(result.meta.countItens).toBe(1)

    expect(result.data[0]!.id).toBe(flow.id)
    expect(result.data[0]!.name).toBe(name)
    expect(result.data[0]!.category).toBe(category)
  })

  test('should be able to list a flows by project Id', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const ownerId = randomUUID()
    const projectId1 = randomUUID()
    const projectId2 = randomUUID()

    const flow1 = await services.flows.createFlow(
      { name: 'flow test', projectId: projectId1 },
      ownerId,
    )
    const flow2 = await services.flows.createFlow(
      { name: 'flow test 2', projectId: projectId2 },
      ownerId,
    )

    const resultFromProject1 = await services.flows.listFlows(
      {
        page: 1,
        perPage: 10,
        modes: TemplatelessFlowsMode,
        projectId: projectId1,
        orderBy: 'createdAt',
        orderByMode: 'desc',
      },
      ownerId,
      false,
    )

    expect(resultFromProject1.data).toHaveLength(1)
    expect(resultFromProject1.data[0]!.id).toBe(flow1.id)
    expect(resultFromProject1.data[0]!.name).toBe(flow1.name)
    expect(resultFromProject1.meta.countItens).toBe(1)

    const resultFromProject2 = await services.flows.listFlows(
      {
        page: 1,
        perPage: 10,
        modes: TemplatelessFlowsMode,
        projectId: projectId2,
        orderBy: 'createdAt',
        orderByMode: 'desc',
      },
      ownerId,
      false,
    )

    expect(resultFromProject2.data).toHaveLength(1)
    expect(resultFromProject2.data[0]!.id).toBe(flow2.id)
    expect(resultFromProject2.data[0]!.name).toBe(flow2.name)
    expect(resultFromProject2.meta.countItens).toBe(1)
  })

  test('should be get flow by id', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const ownerId = randomUUID()

    const flow = await services.flows.createFlow(
      {
        name: 'flow test 2',
        projectId: randomUUID(),
      },
      ownerId,
    )

    const result = await services.flows.getFlowById(flow.id, ownerId, null)

    expect(result).toStrictEqual(flow)
  })

  test('list flows with instances', async () => {
    await using app = await createTestFastifyInstance(false)

    const ownerId = randomUUID()
    const projectId = randomUUID()
    const listId = randomUUID() as string

    const flow1 = await app.apiServices.flows.createFlow(
      { name: 'flow test 4', projectId },
      ownerId,
    )
    const flow2 = await app.apiServices.flows.createFlow(
      { name: 'flow test 5', projectId },
      ownerId,
    )
    const flow3 = await app.apiServices.flows.createFlow(
      { name: 'flow test 6', projectId },
      ownerId,
    )

    const f1s1 = randomUUID()
    const f2s1 = randomUUID()

    const f1l1 = randomUUID()
    const f2l1 = randomUUID()

    await flowsDb
      .insertInto('FlowsStep')
      .values([
        {
          id: f1s1,
          flowId: flow1.id,
          type: 'trigger',
          input: { listId, type: 'scheduled', date: new Date() },
          meta: { position: { x: 1, y: -2 }, data: { a: '1', b: '2' } },
        },
        {
          id: f2s1,
          flowId: flow2.id,
          type: 'trigger',
          input: { listId, type: 'scheduled', date: new Date() },
          meta: { position: { x: 1, y: -2 }, data: { a: '1', b: '2' } },
        },
      ])
      .execute()

    await flowsDb
      .insertInto('FlowInstances')
      .values([
        {
          flowId: flow1.id,
          ownerId,
          state: { leadId: f1l1 },
          positionId: f1s1,
        },
        {
          flowId: flow1.id,
          ownerId,
          state: { leadId: f1l1 },
          positionId: f1s1,
        },
        {
          flowId: flow2.id,
          ownerId,
          state: { leadId: f2l1 },
          positionId: f1s1,
        },
      ])
      .execute()

    await Promise.all([
      flowsDb.updateTable('Flows').set({ startStepId: f1s1 }).where('id', '=', flow1.id).execute(),
      flowsDb.updateTable('Flows').set({ startStepId: f2s1 }).where('id', '=', flow2.id).execute(),
    ])

    const response = await app
      .inject()
      .get('/flows')
      .query({
        page: '1',
        perPage: '10',
        orderBy: 'instancesCount',
        orderByMode: 'desc',
        modes: ['draft'],
      })
      .headers({
        [TestUserHeader]: ownerId,
      })

    expect(response.json()).toMatchObject({
      data: [
        {
          id: flow1.id,
          mode: 'draft',
          projectId,
          ownerId,
          startStepId: f1s1,
          startStep: {
            id: f1s1,
            type: 'trigger',
            input: { listId, type: 'scheduled', date: expect.any(String) },
            meta: { position: { x: 1, y: -2 }, data: { a: '1', b: '2' } },
          },
          instancesCount: '2',
          contactsCount: '1',
        },
        {
          id: flow2.id,
          mode: 'draft',
          projectId,
          ownerId,
          startStepId: f2s1,
          startStep: {
            id: f2s1,
            type: 'trigger',
            input: { listId, type: 'scheduled', date: expect.any(String) },
            meta: { position: { x: 1, y: -2 }, data: { a: '1', b: '2' } },
          },
          instancesCount: '1',
          contactsCount: '1',
        },
        {
          id: flow3.id,
          mode: 'draft',
          projectId,
          ownerId,
          startStepId: '',
          startStep: null,
          instancesCount: '0',
          contactsCount: '0',
        },
      ],
      meta: {
        countItens: 3,
        countPages: 1,
        perPage: 10,
      },
    })
  })
})
