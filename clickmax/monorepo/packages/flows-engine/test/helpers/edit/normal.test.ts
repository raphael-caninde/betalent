import { randomUUID } from 'node:crypto'
import { FlowCategory } from '@clickmax/flows-elements'
import { expect, test } from 'vitest'
import { testSetup } from '../../util/engine.js'
import { createFlow } from '../../util/flow.js'

test('Edit normal flow', async () => {
  await using setup = await testSetup('edit normal flow')

  const idTrigger = randomUUID()
  const idDebug = randomUUID()
  const ownerId = randomUUID()
  const pageId = randomUUID()
  const projectId = randomUUID()
  const inputDebug = { data: randomUUID() }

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
    {
      category: FlowCategory.agendamento,
    },
  )

  expect(flow.steps).toHaveLength(2)
  expect(flow.startStepId).toBe(idTrigger)
  expect(flow.category).toBe(FlowCategory.agendamento)

  const edited = await setup.engine.editFlow(
    flow,
    {
      startStepId: null,
      steps: [],
      category: FlowCategory.marketing,
    },
    flow.id,
    ownerId,
  )

  expect(edited.steps).toHaveLength(0)
  expect(edited.flow.startStepId).toBe(null)
  expect(edited.flow.category).toBe(FlowCategory.marketing)
})
