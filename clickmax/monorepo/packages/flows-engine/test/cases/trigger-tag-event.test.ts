import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'

test('Activates flow and create a instance when the correct event with correct payload is emitted', async () => {
  await using setup = await testSetup('tag trigger event')

  const idTrigger = randomUUID()
  const idDebug = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()
  const inputDebug = { data: randomUUID() }
  const leadId = randomUUID()
  const tagId = randomUUID()

  const tagAppliedEvent = 'crm.tag.lead.apply.v1'
  const tagRemovedEvent = 'crm.tag.lead.remove.v1'

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: { type: 'event' },
        triggerEvent: tagAppliedEvent,
        triggerEventMatch: { tagId: [tagId] },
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
  setup.eventScourer.insertEvent(tagRemovedEvent, { tagId }, { queueTo: setup.eventId })

  for await (const [{ event }] of setup.eventScourer.listen('event-missing')) {
    if (event === tagRemovedEvent) {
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
  setup.eventScourer.insertEvent(tagAppliedEvent, { leadId, tagId }, { queueTo: setup.eventId })

  for await (const [{ event }] of setup.eventScourer.listen('event-missing')) {
    if (event === tagAppliedEvent) {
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
    tagAppliedEvent,
    { leadId, tagId: [tagId] },
    { queueTo: setup.eventId },
  )

  for await (const [{ event }] of setup.eventScourer.listen('event-found')) {
    if (event === tagAppliedEvent) {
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
    state: { tagId: [tagId] },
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
    state: { tagId: [tagId], debug: inputDebug },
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
