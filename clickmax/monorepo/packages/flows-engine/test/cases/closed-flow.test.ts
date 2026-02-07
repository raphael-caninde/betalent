import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'

test('Activates and closes flow to ensure steps continue working', async () => {
  await using setup = await testSetup('closed flow')

  const idTrigger = randomUUID()
  const idDebug = randomUUID()
  const ownerId = randomUUID()
  const inputDebug = { data: randomUUID() }
  const pageId = randomUUID()
  const projectId = randomUUID()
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
  flow.mode = 'active'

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

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTrigger) {
      break
    }

    expect.fail('Unexpected event')
  }

  let createdInstance = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(createdInstance).toMatchObject({
    error: null,
    flowId: flow.id,
    history: [idTrigger],
    ownerId,
    positionId: idTrigger,
    state: { num: 123, pageId, projectId },
    status: 'queued',
  })

  await setup.engine.closeFlow(flow)
  flow.mode = 'closed'

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idDebug) {
      break
    }

    expect.fail('Unexpected event')
  }

  createdInstance = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(createdInstance).toMatchObject({
    error: null,
    flowId: flow.id,
    history: [idTrigger, idDebug],
    positionId: idDebug,
    state: { num: 123, pageId, projectId, debug: inputDebug },
    status: 'finished',
  })

  // tenta disparar evento com flow fechado
  setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    {
      pageId,
      projectId,
      leadId,
      ownerId,
      num: 321,
    },
    { queueTo: setup.eventId },
  )

  // evento rejeitado
  for await (const [{ event }] of setup.eventScourer.listen('event-missing')) {
    if (event === 'crm.lead.created.v1') {
      break
    }

    expect.fail('Unexpected event')
  }

  // ativa novamente
  await setup.engine.activateFlow(flow)

  setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    {
      pageId,
      projectId,
      leadId,
      ownerId,
      num: 456,
    },
    { queueTo: setup.eventId },
  )

  // termina passar
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idDebug) {
      break
    }
  }

  const instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .orderBy('createdAt', 'asc')
    .execute()

  // tem as duas instancias
  expect(instances).toMatchObject([
    {
      error: null,
      flowId: flow.id,
      history: [idTrigger, idDebug],
      positionId: idDebug,
      state: { num: 123, pageId, projectId, debug: inputDebug },
      status: 'finished',
    },
    {
      error: null,
      flowId: flow.id,
      history: [idTrigger, idDebug],
      positionId: idDebug,
      state: { num: 456, pageId, projectId, debug: inputDebug },
      status: 'finished',
    },
  ])

  const finalFlow = await flowsDb
    .selectFrom('Flows')
    .where('id', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(finalFlow.mode).toBe('active')
})
