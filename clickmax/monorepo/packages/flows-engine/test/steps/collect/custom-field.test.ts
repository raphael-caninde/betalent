import { randomUUID } from 'node:crypto'
import { expect, test } from 'vitest'
import { handleStep } from '../../../src/steps/base.js'
import { ProcessorContext } from '../../../src/util/types.js'
import { crmDb, flowsDb } from '../../util/databases.js'
import { testSetup } from '../../util/engine.js'
import { createFlow } from '../../util/flow.js'
import { createFakeLeads } from '../../util/leads.js'

test('tests collect custom field', async () => {
  await using setup = await testSetup('collect custom field')

  const idTrigger = randomUUID()
  const idCollect = randomUUID()
  const ownerId = randomUUID()
  const projectId = randomUUID()
  const idCollectTrue = randomUUID()
  const idCollectFalse = randomUUID()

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

  const CUSTOM_FIELD = Math.random().toString(36).substring(2)

  const flow = await createFlow(
    [
      {
        id: idTrigger,
        type: 'trigger',
        input: {
          type: 'manual',
          listId: list.id,
        },
        target: idCollect,
      },
      {
        id: idCollect,
        type: 'collect',
        input: { field: 'custom', customFieldName: CUSTOM_FIELD },
        target: {
          true: idCollectTrue,
          false: idCollectFalse,
        },
      },
      {
        id: idCollectTrue,
        type: 'debug',
        input: { info: 'deu bom' },
      },
      {
        id: idCollectFalse,
        type: 'debug',
        input: { info: 'deu ruim' },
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
      positionId: idCollect,
      state: { leadId: lead!.id, reply: '28' },
      ownerId,
      history: [idTrigger],
      status: 'queued',
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  const context = new ProcessorContext(setup.logger, flowsDb, crmDb, process.env as any, null)

  // executa a step
  const result = await handleStep(
    flow.steps.find((step) => step.id === idCollect)!,
    [instance.id],
    context,
  )

  // Verifica que o custom field vai ser setado na instancia
  for await (const data of result) {
    expect(data).toStrictEqual({
      instanceId: instance.id,
      next: 'true',
      stateToMerge: { [CUSTOM_FIELD]: '28' },
    })
  }
})
