import { randomUUID } from 'node:crypto'
import type { Flows, StepSchema } from '@clickmax/flows-elements'
import type { Insertable, Selectable } from 'kysely'
import { insertFlow } from '../../src/index.js'
import { flowsDb } from './databases.js'

export async function createFlow(
  stepSchemas: StepSchema[],
  ownerId: string,
  projectId: string = randomUUID(),
  extra?: Partial<Insertable<Flows>>,
): Promise<Selectable<Flows> & { startStep: StepSchema; steps: StepSchema[] }> {
  const { steps, ...flow } = await insertFlow(flowsDb, {
    steps: stepSchemas,
    ownerId,
    projectId,
    name: randomUUID(),
    startStepId: stepSchemas[0]?.id,
    ...extra,
  })

  return {
    ...flow,
    startStep: steps[0]!,
    steps,
  }
}
