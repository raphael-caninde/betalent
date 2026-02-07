import { randomUUID } from 'node:crypto'
import type { ConditionalStatements } from '@clickmax/flows-elements'
import type { Static } from '@sinclair/typebox'
import { expect } from 'vitest'
import { handleStep } from '../../../src/steps/base.js'
import { ProcessorContext } from '../../../src/util/types.js'
import { crmDb, flowsDb } from '../../util/databases.js'
import type { testSetup } from '../../util/engine.js'
import { createFlow } from '../../util/flow.js'

interface TestConditionalData {
  setup: Awaited<ReturnType<typeof testSetup>>
  statement: Static<(typeof ConditionalStatements)[number]>
  ownerId: string
  projectId: string
  true: {
    leadId: string
    instanceState?: any
  }
  false: {
    leadId: string
    instanceState?: any
  }
}

/**
 * Creates test case for conditional step
 */
export async function runTestConditional(data: TestConditionalData) {
  const idTrigger = randomUUID()
  const idConditional = randomUUID()
  const idTrue = randomUUID()
  const idFalse = randomUUID()

  const list = await crmDb
    .insertInto('Lists')
    .values({
      ownerId: data.ownerId,
      description: 'test',
      name: 'test stream',
      filter: { includes: [data.true.leadId, data.false.leadId] },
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
        target: idConditional,
      },
      {
        id: idConditional,
        type: 'conditional',
        input: {
          mode: 'AND',
          statements: [data.statement],
        },
        target: {
          true: idTrue,
          false: idFalse,
        },
      },
      {
        id: idTrue,
        type: 'debug',
        input: { info: 'haz tag' },
      },
      {
        id: idFalse,
        type: 'debug',
        input: { info: 'haz no tag' },
      },
    ],
    data.ownerId,
    data.projectId,
  )

  // ativa o flow
  await flowsDb
    .updateTable('Flows')
    .set('mode', 'active')
    .where('id', '=', flow.id)
    .executeTakeFirstOrThrow()

  const context = new ProcessorContext(data.setup.logger, flowsDb, crmDb, process.env as any, null)

  const [falseInstance, trueInstance] = await flowsDb
    .insertInto('FlowInstances')
    .values([
      {
        flowId: flow.id,
        positionId: idTrigger,
        state: {
          leadId: data.false.leadId,
          ...data.false.instanceState,
        },
        ownerId: data.ownerId,
        history: [idTrigger],
        status: 'queued',
      },
      {
        flowId: flow.id,
        positionId: idTrigger,
        state: {
          leadId: data.true.leadId,
          ...data.true.instanceState,
        },
        ownerId: data.ownerId,
        history: [idTrigger],
        status: 'queued',
      },
    ])
    .returningAll()
    .execute()

  // Resultado esperado (FALSE)
  for await (const data of handleStep(
    flow.steps.find((step) => step.id === idConditional)!,
    [falseInstance!.id],
    context,
  )) {
    expect(data).toStrictEqual({
      instanceId: falseInstance!.id,
      next: 'false',
    })

    break // 1 instance only
  }

  // Resultado esperado (TRUE)
  for await (const data of handleStep(
    flow.steps.find((step) => step.id === idConditional)!,
    [trueInstance!.id],
    context,
  )) {
    expect(data).toStrictEqual({
      instanceId: trueInstance!.id,
      next: 'true',
    })

    break // 1 instance only
  }
}
