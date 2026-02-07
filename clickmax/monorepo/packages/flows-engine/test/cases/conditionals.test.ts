import { randomUUID } from 'node:crypto'
import type { ConditionalSchema } from '@clickmax/flows-elements'
import { describe, expect, test } from 'vitest'
import { flowsDb } from '../util/databases.js'
import { testSetup } from '../util/engine.js'
import { createFlow } from '../util/flow.js'

const FAILURE = -1

const CONDITIONALS = [
  // apenas um check
  [
    {
      type: 'matchStateVariable',
      name: 'a',
      value: '1',
    },
  ],

  // dois checks para testar combinação
  [
    {
      type: 'matchStateVariable',
      name: 'b',
      value: '2',
    },
    {
      type: 'matchStateVariable',
      name: 'c',
      value: '3',
    },
  ],

  // N checks para testar quantidade
  Array.from({ length: 50 }, (_, i) => ({
    type: 'matchStateVariable',
    name: `d${i}`,
    value: i + 1,
  })),
] as const satisfies ConditionalSchema[][]

const MODES = ['AND', 'OR'] as const

for (const mode of MODES) {
  describe(`Conditional ${mode} step`, () => {
    for (const statements of CONDITIONALS) {
      test.concurrent(`Runs ${mode} with ${statements.length} statements`, async () => {
        await using setup = await testSetup(`conditionals ${mode} ${statements.length} statements`)

        const deuBom = randomUUID()
        const deuRuim = randomUUID()
        const idConditional = randomUUID()
        const idDebugFalse = randomUUID()
        const idDebugTrue = randomUUID()
        const idTrigger = randomUUID()
        const ownerId = randomUUID()
        const pageId = randomUUID()
        const leadId = randomUUID()
        const projectId = randomUUID()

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
              target: idConditional,
            },
            {
              id: idConditional,
              type: 'conditional',
              input: {
                mode,
                statements,
              },
              target: {
                true: idDebugTrue,
                false: idDebugFalse,
              },
            },
            {
              id: idDebugTrue,
              type: 'debug',
              input: { message: deuBom },
            },
            {
              id: idDebugFalse,
              type: 'debug',
              input: { message: deuRuim },
            },
          ],
          ownerId,
          projectId,
        )

        await setup.engine.activateFlow(flow)

        // resultado negativo
        {
          const data = Object.fromEntries(
            statements.map((s, i, arr) => {
              switch (mode) {
                case 'AND':
                  // o penúltimo statement é o que vai falhar
                  return [s.name, Math.max(arr.length - 2, 0) === i ? FAILURE : s.value]

                case 'OR':
                  // todos vão falhar
                  return [s.name, FAILURE]
              }
            }),
          )

          setup.eventScourer.insertEvent(
            'crm.lead.created.v1',
            {
              pageId,
              projectId,
              leadId,
              ownerId,
              ...data,
            },
            { queueTo: setup.eventId },
          )

          let instanceId!: string

          for await (const [job] of setup.worker.listen('job-end')) {
            if (job.data.stepId === idDebugFalse) {
              instanceId = job.data.instanceIds[0]!
              break
            }
          }

          const instance = await flowsDb
            .selectFrom('FlowInstances')
            .where('id', '=', instanceId)
            .selectAll()
            .executeTakeFirstOrThrow()

          expect(instance).toMatchObject({
            positionId: idDebugFalse,
            history: [idTrigger, idConditional, idDebugFalse],
            status: 'finished',
            state: {
              pageId,
              projectId,
              debug: { message: deuRuim },
              ...data,
            },
          })
        }

        // resultado positivo
        {
          const data = Object.fromEntries(
            statements.map((s, i, arr) => {
              switch (mode) {
                case 'AND':
                  // todos vão funcionar
                  return [s.name, s.value]

                case 'OR':
                  // o penúltimo statement é o que vai funcionar
                  return [s.name, Math.max(arr.length - 2, 0) === i ? s.value : FAILURE]
              }
            }),
          )

          setup.eventScourer.insertEvent(
            'crm.lead.created.v1',
            {
              pageId,
              projectId,
              leadId,
              ownerId,
              ...data,
            },
            { queueTo: setup.eventId },
          )

          let instanceId!: string

          for await (const [job] of setup.worker.listen('job-end')) {
            if (job.data.stepId === idDebugTrue) {
              instanceId = job.data.instanceIds[0]!
              break
            }
          }

          const instance = await flowsDb
            .selectFrom('FlowInstances')
            .where('id', '=', instanceId)
            .selectAll()
            .executeTakeFirstOrThrow()

          expect(instance).toMatchObject({
            positionId: idDebugTrue,
            history: [idTrigger, idConditional, idDebugTrue],
            status: 'finished',
            state: {
              pageId,
              projectId,
              ...data,
              debug: { message: deuBom },
            },
          })
        }
      })
    }
  })
}
