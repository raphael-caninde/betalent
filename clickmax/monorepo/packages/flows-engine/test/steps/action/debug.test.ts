import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { handleStep } from '../../../src/steps/base.js'
import { ProcessorContext } from '../../../src/util/types.js'
import { crmDb, flowsDb } from '../../util/databases.js'
import { testSetup } from '../../util/engine.js'
import { createFlow } from '../../util/flow.js'
import { createFakeLeads } from '../../util/leads.js'

test('tests debug step', async () => {
  await using setup = await testSetup('test debug step')

  const idTrigger = randomUUID()
  const idDebug = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()

  const [lead] = await createFakeLeads(ownerId, projectId, 1)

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

  const random = Math.random()

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: {
          type: 'manual',
          listId: list.id,
        },
        target: idDebug,
      },
      {
        id: idDebug,
        type: 'debug',
        input: { random },
      },
    ],
    ownerId,
    projectId,
  )

  // ativa o flow
  await flowsDb
    .updateTable('Flows')
    .set('mode', 'active')
    .where('id', '=', flow.id)
    .executeTakeFirstOrThrow()

  // cria a instance
  const instance = await flowsDb
    .insertInto('FlowInstances')
    .values({
      flowId: flow.id,
      positionId: idDebug,
      state: { leadId: lead!.id },
      ownerId,
      history: [idTrigger],
      status: 'queued',
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const context = new ProcessorContext(setup.logger, flowsDb, crmDb, process.env as any, null)

  // executa a step
  const result = await handleStep(
    flow.steps.find((step) => step.id === idDebug)!,
    [instance.id],
    context,
  )

  // tests instance result
  for await (const data of result) {
    expect(data).toStrictEqual({
      instanceId: instance.id,
      next: 'continue',
      stateToMerge: { debug: { random } },
    })
  }
})
