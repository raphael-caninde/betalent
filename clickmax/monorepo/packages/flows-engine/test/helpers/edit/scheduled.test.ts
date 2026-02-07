import { randomUUID } from 'node:crypto'
import { FlowCategory } from '@clickmax/flows-elements'
import { expect, test } from 'vitest'
import { crmDb, flowsDb } from '../../util/databases.js'
import { testSetup } from '../../util/engine.js'
import { createFlow } from '../../util/flow.js'

test('Edit scheduled flow', async () => {
  await using setup = await testSetup('edit scheduled flow')

  const idScheduled = randomUUID()
  const idManual = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()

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
  const halfSecond = new Date(now + 500)
  const oneSecond = new Date(now + 1000)

  let { steps, startStep, ...flow } = await createFlow(
    [
      {
        id: idScheduled,
        type: 'trigger',
        input: {
          type: 'scheduled',
          date: halfSecond,
          listId: list.id,
        },
      },
    ],
    ownerId,
    projectId,
    {
      category: FlowCategory.agendamento,
    },
  )

  // Flow em draft
  expect(flow.mode).toBe('draft')
  expect(flow.startStepId).toBe(idScheduled)
  expect(flow.category).toBe(FlowCategory.agendamento)

  // Ativa o flow
  await setup.engine.activateFlow({ ...flow, startStep })
  flow = await flowsDb
    .selectFrom('Flows')
    .selectAll()
    .where('id', '=', flow.id)
    .executeTakeFirstOrThrow()

  // Flow esperando para ser ativado
  expect(flow.mode).toBe('scheduled')
  expect(flow.scheduledJobId).toBeDefined()

  // Job criado
  let job = await setup.queueScheduler.getJobById(flow.scheduledJobId!)
  expect(job).toBeDefined()
  expect(await job!.getState()).toBe('delayed')

  // Só existe um job
  let allJobs = await setup.queueScheduler.getJobs()
  expect(allJobs).toHaveLength(1)
  expect(allJobs[0]!.id).toBe(job!.id)

  // Edita o flow para uma outra data
  let edited = await setup.engine.editFlow(
    flow,
    {
      startStepId: idScheduled,
      category: FlowCategory.marketing,
      steps: [
        {
          id: idScheduled,
          type: 'trigger',
          input: {
            type: 'scheduled',
            date: oneSecond,
            listId: list.id,
          },
        },
      ],
    },
    flow.id,
    ownerId,
  )

  // Flow ainda agendado
  expect(edited.flow.mode).toBe('scheduled')
  expect(edited.flow.startStepId).toBe(idScheduled)
  expect(edited.flow.category).toBe(FlowCategory.marketing)

  // Flow agendado para um outro job
  expect(edited.flow.scheduledJobId).toBeDefined()
  expect(edited.flow.scheduledJobId).not.toBe(flow.scheduledJobId)

  // Job criado
  job = await setup.queueScheduler.getJobById(edited.flow.scheduledJobId!)
  expect(job).toBeDefined()
  expect(await job!.getState()).toBe('delayed')

  // Antigo job não existe
  const oldJob = await setup.queueScheduler.getJobById(flow.scheduledJobId!)
  expect(oldJob).toBeUndefined()

  // Só existe um job
  allJobs = await setup.queueScheduler.getJobs()
  expect(allJobs).toHaveLength(1)
  expect(allJobs[0]!.id).toBe(job!.id)

  // Edita o flow novamente só que sem o trigger scheduled
  edited = await setup.engine.editFlow(
    edited.flow,
    {
      startStepId: idManual,
      category: FlowCategory.feedback,
      steps: [
        {
          id: idManual,
          type: 'trigger',
          input: {
            type: 'manual',
            listId: list.id,
          },
        },
      ],
    },
    flow.id,
    ownerId,
  )

  // Flow em draft
  expect(edited.flow.mode).toBe('draft')
  expect(edited.flow.startStepId).toBe(idManual)
  expect(edited.flow.category).toBe(FlowCategory.feedback)

  // Sem scheduled job id
  expect(edited.flow.scheduledJobId).toBeNull()

  // Nenhum job existe
  allJobs = await setup.queueScheduler.getJobs()
  expect(allJobs).toHaveLength(0)
})
