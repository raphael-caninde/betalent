import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import { Env } from '../../util/environment.js'
import {
  apiDb,
  crmDb,
  flowsDb,
  funnelsDb,
  hermesDb,
  productsDb,
} from '../../util/test/databases.js'

beforeEach(async () => {
  await flowsDb.deleteFrom('Flows').where('ownerId', '=', Env.CLICKMAX_OWNER_ID).execute()
})

describe('list flows', () => {
  test.sequential(
    'ensure that normal user can create flow, but not an template flow.',
    async () => {
      const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

      const ownerId = randomUUID()
      const projectId = randomUUID()

      const category = 'cobranca'
      const name = 'flow test'

      const flow = await services.flows.createFlow({ name, category, projectId }, ownerId)
      expect(flow).toBeDefined()
      expect(flow.ownerId).toBe(ownerId)

      await expect(services.flows.makeFlowTemplate(flow.id, ownerId)).rejects.toThrowError(
        'You do not have permission to create public templates',
      )
    },
  )

  test.sequential('should create a template flow', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const ownerId = Env.CLICKMAX_OWNER_ID
    const projectId = randomUUID()

    const category = 'cobranca'
    const name = 'flow test'

    const flow = await services.flows.createFlow({ name, category, projectId }, ownerId)
    expect(flow).toBeDefined()
    await services.flows.makeFlowTemplate(flow.id, ownerId)

    const result = await services.flows.listFlows(
      {
        page: 1,
        perPage: 10,
        orderBy: 'createdAt',
        orderByMode: 'desc',
        modes: [],
      },
      ownerId,
      true,
    )

    expect(result.data).toHaveLength(1)
    expect(result.meta.countItens).toBe(1)

    expect(result.data[0]!.id).toBe(flow.id)
    expect(result.data[0]!.name).toBe(name)
    expect(result.data[0]!.category).toBe(category)
  })

  test.sequential('list template flows', async () => {
    const services = createServices(flowsDb, apiDb, crmDb, hermesDb, productsDb, funnelsDb)

    const ownerId = Env.CLICKMAX_OWNER_ID
    const projectId = randomUUID()

    const category = 'cobranca'
    const name = 'flow test'

    const flow = await services.flows.createFlow({ name, category, projectId }, ownerId)
    const flow2 = await services.flows.createFlow({ name, category, projectId }, ownerId)
    await services.flows.makeFlowTemplate(flow.id, ownerId)
    await services.flows.makeFlowTemplate(flow2.id, ownerId)

    const result = await services.flows.listFlows(
      {
        page: 1,
        perPage: 10,
        orderBy: 'createdAt',
        orderByMode: 'desc',
        modes: [],
      },
      ownerId,
      true,
    )

    expect(result.data).toHaveLength(2)
    expect(result.meta.countItens).toBe(2)

    expect(
      result.data.every((flow) => {
        return flow.mode === 'template'
      }),
    ).toBe(true)
    expect(
      result.data.every((flow) => {
        return flow.ownerId === Env.CLICKMAX_OWNER_ID
      }),
    ).toBe(true)
    expect(
      result.data.every((flow) => {
        return flow.projectId === projectId
      }),
    ).toBe(true)
    expect(
      result.data.every((flow) => {
        return flow.category === category
      }),
    ).toBe(true)
  })
})
