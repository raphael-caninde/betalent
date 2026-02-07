import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { crmDb, flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'
import { createFakeLeads } from '../util/leads.js'

test('Activates scheduled flow on time', async () => {
  await using setup = await testSetup('scheduled')

  const idTrigger = randomUUID()
  const idDebug = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()

  const key = Math.random()
  const value = key + 1

  const LEADS_AMOUNT = 3

  await createFakeLeads(ownerId, projectId, LEADS_AMOUNT)

  const list = await crmDb
    .insertInto('Lists')
    .values({
      ownerId,
      description: 'test',
      name: 'test stream',
      filter: { projects: [projectId] },
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const now = Date.now()
  const _500ms = new Date(now + 500)

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: {
          type: 'scheduled',
          date: _500ms,
          listId: list.id,
        },
        target: idDebug,
      },
      {
        id: idDebug,
        type: 'debug',
        input: { [key]: value },
      },
    ],
    ownerId,
    projectId,
  )

  await setup.engine.activateFlow(flow)

  let instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .orderBy('id')
    .execute()

  // No instances should be created yet
  expect(instances).toHaveLength(0)

  // Wait for the scheduled time
  for await (const [job] of setup.worker.listen('job-start')) {
    expect(job.data.stepId).toBe(idTrigger)
    expect(job.data.flowId).toBe(flow.id)
    expect(job.data.instanceIds.length).toBe(LEADS_AMOUNT)
    break
  }

  const after = Date.now()

  // Check if the scheduled time was respected
  expect(after - now).toBeGreaterThan(500)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idDebug) {
      break
    }
  }

  instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .orderBy('id')
    .execute()

  expect(instances).toHaveLength(LEADS_AMOUNT)

  for (const instance of instances) {
    expect(instance.positionId).toBe(idDebug)
    expect(instance.status).toBe('finished')
    expect(instance.state).toMatchObject({
      debug: { [key]: value },
    })
  }

  const finalFlow = await flowsDb
    .selectFrom('Flows')
    .where('id', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(finalFlow).toMatchObject({
    ownerId,
    projectId,
    mode: 'archived',
    scheduledJobId: null,
  })
})
