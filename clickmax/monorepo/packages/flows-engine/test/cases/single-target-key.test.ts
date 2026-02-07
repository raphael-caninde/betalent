import { randomUUID } from 'node:crypto'
import { CMConstants } from '@clickmax/constants'
import { expect, test } from 'vitest'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'
import { createFakeLeads } from '../util/leads.js'

test('Target object missing key finalizes instance', async () => {
  await using setup = await testSetup('single target key')

  const idDebugFalse = randomUUID()
  const idTimeout = randomUUID()
  const idTrigger = randomUUID()
  const ownerId = randomUUID()
  const pageId = randomUUID()
  const projectId = randomUUID()

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: { type: 'event' },
        triggerEvent: 'crm.lead.created.v1',
        triggerEventMatch: { pageId, projectId },
        target: idTimeout,
      },
      {
        id: idTimeout,
        type: 'timeout',
        input: {
          when: CMConstants.Time.HoursInMillis * 100,
        },
        target: {
          false: idDebugFalse,
        },
      },
      {
        id: idDebugFalse,
        type: 'debug',
        input: { info: 'bateu o timeout' },
      },
    ],
    ownerId,
    projectId,
  )

  await setup.engine.activateFlow(flow)

  const [lead] = await createFakeLeads(ownerId, projectId, 1, undefined, 'arthur@bilhon.tech')

  void setup.eventScourer.insertEvent(
    'crm.lead.created.v1',
    {
      pageId,
      projectId,
      leadId: lead!.id,
    },
    { queueTo: setup.eventId },
  )

  let instanceId!: string
  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeout) {
      instanceId = job.data.instanceIds[0]!
      break
    }
  }

  const finalizedInstance = await flowsDb
    .selectFrom('FlowInstances')
    .where('id', '=', instanceId)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(finalizedInstance).toMatchObject({
    status: 'finished',
    state: { pageId, projectId, leadId: lead!.id },
    positionId: idTimeout,
    history: [idTrigger, idTimeout],
    jobId: null,
    error: null,
  })
})
