import { randomUUID } from 'node:crypto'
import { CMConstants } from '@clickmax/constants'
import { expect, test } from 'vitest'
import { crmDb, flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'
import { createFakeLeads } from '../util/leads.js'

test('activate flow startStep manual trigger', async () => {
  await using setup = await testSetup('timeout')

  const idTrigger = randomUUID()
  const idTimeout = randomUUID()
  const idTimeoutFalse = randomUUID()
  const idTimeoutTrue = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()

  const leads = await createFakeLeads(ownerId, projectId, 3)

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

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: {
          type: 'manual',
          listId: list.id,
        },
        target: idTimeout,
      },
      {
        id: idTimeout,
        type: 'timeout',
        input: {
          when: CMConstants.Time.HoursInMillis * 500,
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
        type: 'debug',
        input: { info: 'chamado callback url' },
      },
    ],
    ownerId,
    projectId,
  )

  setup.engine.activateFlow(flow).catch(console.error)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeout) {
      break
    }
  }

  let instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  expect(instances).toHaveLength(leads.length)
  for (const instance of instances) {
    expect(instance.positionId).toBe(idTimeout)
    expect(instance.status).toBe('scheduled') // agendado para o timeout
  }

  const resumedInstanceId = instances[0]!.id
  setup.engine.resumeInstanceExecution(resumedInstanceId).catch(console.error)

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeoutFalse) {
      break
    }
  }

  instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  let instanceFalse = instances.find((i) => i.positionId === idTimeoutFalse)

  expect(instanceFalse!.id).toBe(resumedInstanceId)
  expect(instanceFalse!.status).toBe('finished')

  let instancesTrue = instances.filter((i) => i.positionId === idTimeout)
  expect(instancesTrue).toHaveLength(leads.length - 1)

  for (const instance of instancesTrue) {
    expect(instance.positionId).toBe(idTimeout)
    expect(instance.status).toBe('scheduled') // agendado para o timeout
  }

  for await (const [job] of setup.worker.listen('job-end')) {
    if (job.data.stepId === idTimeoutTrue) {
      break
    }
  }

  instances = await flowsDb
    .selectFrom('FlowInstances')
    .where('flowId', '=', flow.id)
    .selectAll()
    .execute()

  instanceFalse = instances.find((i) => i.positionId === idTimeoutFalse)

  // manteve-se igual
  expect(instanceFalse).toMatchObject({
    state: {
      debug: { info: 'chamado callback url' },
      leadId: instanceFalse?.state.leadId,
    },
    flowId: flow.id,
    positionId: idTimeoutFalse,
    history: [idTrigger, idTimeout, idTimeoutFalse],
    error: null,
    jobId: null,
    status: 'finished',
  })

  instancesTrue = instances.filter((i) => i.positionId === idTimeoutTrue)
  expect(instancesTrue).toHaveLength(leads.length - 1)

  for (const instance of instancesTrue) {
    expect(instance).toMatchObject({
      state: {
        debug: { info: 'estourou timeout' },
        leadId: instance.state.leadId,
      },
      flowId: flow.id,
      positionId: idTimeoutTrue,
      history: [idTrigger, idTimeout, idTimeoutTrue],
      error: null,
      jobId: null,
      status: 'finished',
    })
  }

  const finalFlow = await flowsDb
    .selectFrom('Flows')
    .where('id', '=', flow.id)
    .selectAll()
    .executeTakeFirstOrThrow()

  expect(finalFlow.mode).toBe('archived')
})
