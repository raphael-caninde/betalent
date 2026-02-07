import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { insertFlow } from '../../src/index.js'
import { DEBUG_TEST_WAIT_KEY } from '../../src/steps/debug.js'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'

test('Archives a flow and ensure all instances get archived as well', async () => {
  await using setup = await testSetup('archived flow')

  const idTimeout = randomUUID()
  const idTimeoutFalse = randomUUID()
  const idSleep = randomUUID()
  const idTimeoutTrue = randomUUID()
  const idTrigger = randomUUID()
  const ownerId = randomUUID()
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
        target: idSleep,
      },
      {
        id: idSleep,
        type: 'debug',
        input: {
          [DEBUG_TEST_WAIT_KEY]: 100,
        },
        target: idTimeout,
      },
      {
        id: idTimeout,
        type: 'timeout',
        input: {
          when: 1, // 1h
        },
        target: {
          true: idTimeoutTrue,
          false: idTimeoutFalse,
        },
      },
      {
        id: idTimeoutTrue,
        type: 'debug',
        input: { info: 'timeout true' },
      },
      {
        id: idTimeoutFalse,
        type: 'debug',
        input: { info: 'timeout false' },
      },
    ],
    ownerId,
    projectId,
  )

  setup.engine.activateFlow(flow).catch(console.error)
  flow.mode = 'active'

  void setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    { pageId, projectId, test: 'no timeout', leadId, ownerId },
    { queueTo: setup.eventId },
  )

  let scheduledInstanceId!: string

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeout) {
      scheduledInstanceId = job.data.instanceIds[0]!
      break
    }
  }

  void setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    { pageId, projectId, test: 'finalizado', leadId, ownerId },
    { queueTo: setup.eventId },
  )

  let finishedInstanceId!: string

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeout) {
      finishedInstanceId = job.data.instanceIds[0]!
      break
    }
  }

  // espera o resume cancelar o timeout
  setup.engine.resumeInstanceExecution(finishedInstanceId).catch(console.error)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeoutFalse) {
      break
    }
  }

  void setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    { pageId, projectId, test: 'em execucao', leadId: randomUUID(), ownerId },
    { queueTo: setup.eventId },
  )

  let queuedInstanceId!: string

  for await (const [job] of setup.worker.listen('job-start')) {
    if (job.data.stepId === idSleep) {
      queuedInstanceId = job.data.instanceIds[0]!
      break
    }
  }

  let instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .orderBy('createdAt')
    .selectAll()
    .execute()

  expect(instances).toMatchObject([
    {
      id: scheduledInstanceId,
      status: 'scheduled',
      positionId: idTimeout,
      history: [idTrigger, idSleep, idTimeout],
    },
    {
      id: finishedInstanceId,
      status: 'finished',
      positionId: idTimeoutFalse,
      history: [idTrigger, idSleep, idTimeout, idTimeoutFalse],
    },
    {
      id: queuedInstanceId,
      status: 'queued',
      positionId: idSleep,
      history: [idTrigger, idSleep],
    },
  ])

  setup.engine.archiveFlow(flow).catch(console.error)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idSleep) {
      break
    }
  }

  instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .orderBy('createdAt')
    .selectAll()
    .execute()

  expect(instances).toMatchObject([
    {
      id: scheduledInstanceId,
      status: 'canceled',
      positionId: idTimeout,
      history: [idTrigger, idSleep, idTimeout],
    },
    {
      id: finishedInstanceId,
      status: 'finished', // se manteve finished
      positionId: idTimeoutFalse,
      history: [idTrigger, idSleep, idTimeout, idTimeoutFalse],
    },
    {
      id: queuedInstanceId,
      status: 'canceled',
      positionId: idSleep,
      history: [idTrigger, idSleep],
    },
  ])

  const finalFlow = await flowsDb
    .selectFrom('Flows')
    .where('id', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(finalFlow.mode).toBe('archived')
})

test('should be able to archive an template flow', async () => {
  await using services = await testSetup('archived flow')

  const ownerId = randomUUID()
  const projectId = randomUUID()

  const category = 'cobranca'
  const name = 'flow test'
  const insertedFlow = await insertFlow(flowsDb, { name, category, projectId, ownerId, steps: [] })

  /// Make flow template and enable sharing
  const templateFlow = await flowsDb
    .updateTable('Flows')
    .where('id', '=', insertedFlow.id)
    .set('shareId', randomUUID().slice(-8))
    .set('shareSingle', false)
    .set('mode', 'template')
    .set('modeMeta', { locked: true })
    .returningAll()
    .executeTakeFirstOrThrow()

  expect(templateFlow.id).toEqual(insertedFlow.id)

  await expect(services.engine.archiveFlow(templateFlow)).resolves.toBeTruthy()

  const afterArchive = await flowsDb
    .selectFrom('Flows')
    .where('id', '=', templateFlow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(afterArchive.mode).toEqual('archived')
  expect(afterArchive.shareId).toEqual(null)
})
