import { randomUUID } from 'node:crypto'
import { CMConstants } from '@clickmax/constants'
import { expect, test } from 'vitest'
import { crmDb, flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'
import { createFakeLeads } from '../util/leads.js'

test('ensures collect saves reply state', async () => {
  await using setup = await testSetup('collect test')

  const idCollectFalse = randomUUID()
  const idCollectTrue = randomUUID()
  const idTimeout = randomUUID()
  const idTimeoutFalse = randomUUID()
  const idTimeoutTrue = randomUUID()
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
          true: idTimeoutTrue,
          false: idTimeoutFalse,
        },
      },
      {
        id: idTimeoutTrue,
        type: 'debug',
        input: { info: 'estourou timeout' },
      },
      {
        id: idTimeoutFalse,
        type: 'collect',
        input: { field: 'email' },
        target: {
          true: idCollectTrue,
          false: idCollectFalse,
        },
      },
      {
        id: idCollectTrue,
        type: 'debug',
        input: { info: 'coletou email' },
      },
      {
        id: idCollectFalse,
        type: 'debug',
        input: { info: 'não coletou email' },
      },
    ],
    ownerId,
    projectId,
  )

  await setup.engine.activateFlow(flow)

  // Lead e input válidos
  {
    const [lead] = await createFakeLeads(ownerId, projectId, 1, undefined, 'arthur-c0@bilhon.tech')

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

    let instanceValid = await flowsDb
      .selectFrom('FlowInstances')
      .where('id', '=', instanceId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(instanceValid).toMatchObject({
      status: 'scheduled',
      state: { pageId, projectId, leadId: lead!.id },
      positionId: idTimeout,
    })

    // Reativa o timeout com um email valido
    await setup.engine.resumeInstanceExecution(instanceValid!.id, undefined, {
      reply: '  Meu email é arthur2@bilhon.tech asdasd  ',
    })

    for await (const [job] of setup.worker.listen('job-end')) {
      if (job.data.stepId === idCollectTrue) {
        break
      }
    }

    instanceValid = await flowsDb
      .selectFrom('FlowInstances')
      .where('id', '=', instanceId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(instanceValid).toMatchObject({
      status: 'finished',
      state: {
        pageId,
        projectId,
        leadId: lead!.id,
        debug: { info: 'coletou email' },
      },
      positionId: idCollectTrue,
    })

    const updatedLead = await crmDb
      .selectFrom('Leads')
      .where('id', '=', lead!.id)
      .select('email')
      .executeTakeFirstOrThrow()

    expect(lead!.email).toEqual('arthur-c0@bilhon.tech')
    expect(updatedLead.email).toEqual('arthur2@bilhon.tech')
  }

  // Input invalido
  {
    const [lead] = await createFakeLeads(ownerId, projectId, 1, undefined, 'arthur-c1@bilhon.tech')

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

    let instanceInvalid = await flowsDb
      .selectFrom('FlowInstances')
      .where('id', '=', instanceId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(instanceInvalid).toMatchObject({
      status: 'scheduled',
      state: { pageId, projectId },
      positionId: idTimeout,
    })

    // Reativa o timeout com um email invalido
    await setup.engine.resumeInstanceExecution(instanceInvalid!.id, undefined, {
      reply: '  nao sei meu email  ',
    })

    for await (const [job] of setup.worker.listen('job-end')) {
      if (job.data.stepId === idCollectFalse) {
        break
      }
    }

    instanceInvalid = await flowsDb
      .selectFrom('FlowInstances')
      .where('id', '=', instanceId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(instanceInvalid).toMatchObject({
      status: 'finished',
      state: {
        pageId,
        projectId,
        debug: { info: 'não coletou email' },
      },
      positionId: idCollectFalse,
    })
  }

  // timeout
  {
    const [lead] = await createFakeLeads(ownerId, projectId, 1, undefined, 'arthur-c2@bilhon.tech')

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

    let instanceTimeout = await flowsDb
      .selectFrom('FlowInstances')
      .where('id', '=', instanceId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(instanceTimeout).toMatchObject({
      status: 'scheduled',
      state: { pageId, projectId },
      positionId: idTimeout,
    })

    // bateu o timeout
    for await (const [job] of setup.worker.listen('job-end')) {
      if (job.data.stepId === idTimeoutTrue) {
        break
      }
    }

    instanceTimeout = await flowsDb
      .selectFrom('FlowInstances')
      .where('id', '=', instanceId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(instanceTimeout).toMatchObject({
      status: 'finished',
      state: {
        pageId,
        projectId,
        debug: { info: 'estourou timeout' },
      },
      positionId: idTimeoutTrue,
    })
  }
})
