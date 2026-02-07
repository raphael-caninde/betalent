import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'

test('Activates flow and create a instance when the correct event is emitted', async () => {
  await using setup = await testSetup('trigger event')

  const idTrigger = randomUUID()
  const idDebug = randomUUID()
  const ownerId = randomUUID()
  const pageId = randomUUID()
  const projectId = randomUUID()
  const inputDebug = { data: randomUUID() }
  const leadId = randomUUID()

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: {
          type: 'event',
        },
        triggerEvent: 'crm.lead.created.v1',
        triggerEventMatch: {
          pageId,
          projectId,
        },
        target: idDebug,
      },
      {
        id: idDebug,
        type: 'debug',
        input: inputDebug,
      },
    ],
    ownerId,
    projectId,
  )

  await setup.engine.activateFlow(flow)

  let createdInstances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  expect(createdInstances).toHaveLength(0)

  const activeFlow = await flowsDb
    .selectFrom('Flows')
    .where('id', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(activeFlow.mode).toBe('active')

  // wrong event!
  setup.eventScourer.insertEvent(
    'crm.tag.lead.apply.v1',
    {
      pageId,
      projectId,
    },
    { queueTo: setup.eventId },
  )

  for await (const [{ event }] of setup.eventScourer.listen('event-missing')) {
    if (event === 'crm.tag.lead.apply.v1') {
      break
    }

    expect.fail('Unexpected event')
  }

  createdInstances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  expect(createdInstances).toHaveLength(0)

  // right event, wrong data!
  setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    {
      pageId: randomUUID(),
      projectId: randomUUID(),
      leadId,
      ownerId,
    },
    { queueTo: setup.eventId },
  )

  for await (const [{ event }] of setup.eventScourer.listen('event-missing')) {
    if (event === 'crm.lead.created.v1') {
      break
    }

    expect.fail('Unexpected event')
  }

  createdInstances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  expect(createdInstances).toHaveLength(0)

  // right event and data
  setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    {
      pageId,
      projectId,
      leadId,
      ownerId,
      num: 123,
    },
    { queueTo: setup.eventId },
  )

  for await (const [{ event }] of setup.eventScourer.listen('event-found')) {
    if (event === 'crm.lead.created.v1') {
      break
    }

    expect.fail('Unexpected event')
  }

  createdInstances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  expect(createdInstances).toHaveLength(1)

  expect(createdInstances[0]).toMatchObject({
    state: { pageId, projectId },
    flowId: flow.id,
    positionId: idTrigger,
    history: [],
    error: null,
    status: 'queued',
  })

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idDebug) {
      break
    }
  }

  createdInstances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  expect(createdInstances).toHaveLength(1)

  expect(createdInstances[0]).toMatchObject({
    state: { pageId, projectId, debug: inputDebug },
    flowId: flow.id,
    positionId: idDebug,
    history: [idTrigger, idDebug],
    error: null,
    status: 'finished',
  })

  const finalFlow = await flowsDb
    .selectFrom('Flows')
    .where('id', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(finalFlow.mode).toBe('active')
})
