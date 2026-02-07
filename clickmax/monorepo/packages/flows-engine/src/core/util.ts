import { randomUUID } from 'node:crypto'
import {
  FilterError,
  type Flows,
  type FlowsMode,
  filterOwnedIds,
  type StepSchema,
} from '@clickmax/flows-elements'
import type { FlowsKyselyDb, FlowsStep } from '@clickmax/models/flows'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import { type Insertable, type RawBuilder, type Selectable, sql } from 'kysely'
import { nanoid } from 'nanoid'
import type { ImportFlowsSchema } from './models.js'

export function canEditFlow(mode: FlowsMode) {
  return mode === 'draft' || mode === 'scheduled' || mode === 'template'
}

export function canActiveFlow(mode: FlowsMode) {
  return mode === 'draft' || mode === 'scheduled' || mode === 'closed'
}

export function canCloseFlow(mode: FlowsMode) {
  return mode === 'active'
}

export function canArchiveFlow(mode: FlowsMode) {
  return mode === 'closed' || mode === 'active' || mode === 'template'
}

export function canDeleteFlow(mode: FlowsMode) {
  return mode === 'draft' || mode === 'template'
}

export function canTemplateFlow(mode: FlowsMode) {
  return mode === 'draft'
}

export function isLockedFlow(modeMeta: KyselyTypes.FlowsModeMeta | null) {
  return !!modeMeta?.locked
}

/**
 * # This method mutates original data
 */
export function serializeStep(flowStep: StepSchema) {
  const step = flowStep as any

  step.action ||= undefined
  step.input ||= undefined
  step.meta ||= undefined
  step.target ||= undefined
  step.triggerEvent ||= undefined
  step.triggerEventMatch ||= undefined
  step.triggerExtraMatch ||= undefined
}

/**
 * # This method mutates original data
 */
export function serializeSteps(flowSteps: Selectable<FlowsStep>[]): StepSchema[] {
  for (const step of flowSteps as StepSchema[]) {
    serializeStep(step)
  }

  // Would be awful to add a lot of if statements to just check if the right
  // property is being assigned here. And we can be sure of that because the
  // I/O schema will guarantee that for us.
  return flowSteps as StepSchema[]
}

/**
 * # This method mutates original data
 */
export function prepareStepsToInsert(steps: StepSchema[], flowId: string) {
  return steps.map((step) => ({
    ...step,
    flowId,
    target: kyselyJson(step.target),
    input: kyselyJson(step.input),
  }))
}

/**
 * Ensures data is in JSON format and converts it to a SQL raw builder
 *
 * @see https://github.com/kysely-org/kysely/issues/209
 */
function kyselyJson(data: unknown): RawBuilder<any> | undefined {
  return data ? sql`${JSON.stringify(data)}` : undefined
}

/**
 * Inserts a new flow into the database
 */
export function insertFlow(
  flowsDb: FlowsKyselyDb,
  { steps, startStepId, ...flow }: Insertable<Flows> & { steps: StepSchema[] },
): Promise<Selectable<Flows> & { steps: StepSchema[] }> {
  if (steps.length && !startStepId) {
    throw httpErrors.badRequest('Missing startStepId')
  }

  return flowsDb.transaction().execute(async (trx) => {
    // Insere o novo fluxo
    const createdFlow = await trx
      .insertInto('Flows')
      .values(flow)
      .returningAll()
      .executeTakeFirstOrThrow()

    const insertedSteps: Selectable<FlowsStep>[] = []

    // Insere as steps apenas se houver
    if (steps.length) {
      const prepared = prepareStepsToInsert(steps, createdFlow.id)
      const inserted = await trx.insertInto('FlowsStep').values(prepared).returningAll().execute()

      insertedSteps.push(...inserted)

      // Conecta as steps com o fluxo
      if (startStepId) {
        await trx
          .updateTable('Flows')
          .set('startStepId', startStepId)
          .where('id', '=', createdFlow.id)
          .returningAll()
          .executeTakeFirstOrThrow()
      }
    }

    return {
      ...createdFlow,
      startStepId: startStepId || null,
      steps: serializeSteps(insertedSteps),
    }
  })
}

/**
 * Alterando todos os IDs do flow para que ele possa ser clonado
 *
 * **Este método muta o objeto original e suas referencias**
 *
 * Caso o objeto é compartilhado, use `structuredClone` antes de chamar este método.
 */
export function cloneFlow(
  flow: Selectable<Flows> & { steps: StepSchema[] },
  namePostfix = true,
  cloningOwnFlows = false,
  idsMap?: Record<string, string>,
): Selectable<Flows> & { steps: StepSchema[] } {
  // Clona o objeto para evitar mutar o original
  const cloned = structuredClone(flow)

  const cache = new Map<string, string>()

  // Altera id para não conflitar
  cloned.id = randomUUID()
  cloned.scheduledJobId = null
  cloned.mode = 'draft'
  cloned.createdAt = new Date()
  cloned.updatedAt = new Date()
  cloned.shareId = null
  cloned.shareCount = 0
  cloned.shareSingle = false
  cloned.modeMeta = null

  cloned.importedId = null
  if (!cloningOwnFlows) {
    cloned.importedId = flow.id
  }

  if (namePostfix) {
    cloned.name += ' (1)'
  }

  // Poderíamos seguir a linked list, mas em steps que não estão em um link
  // seriam mantidas na mesma posição
  for (const step of cloned.steps) {
    const oldStepId = step.id
    const newStepId = cloneStep(step.id, cache, cloned.steps)

    if (idsMap) {
      idsMap[newStepId] = oldStepId
    }

    // Altera a referencia do start step id
    if (cloned.startStepId === oldStepId) {
      cloned.startStepId = newStepId
    }
  }

  return cloned
}

/**
 * Clona a step e retorna o novo Id
 */
export function cloneStep(
  stepId: string,
  cache: Map<string, string>,
  allSteps: StepSchema[],
): string {
  // Otimização para evitar clonar a mesma step mais de uma vez
  {
    const cached = cache.get(stepId)

    if (cached) {
      return cached
    }
  }

  const step = allSteps.find((s) => s.id === stepId)

  if (!step) {
    throw new Error(`Step ${step} not found`)
  }

  // Altera o ID antigo para o novo
  // Salva o cache duplamente pois a mesma step vai pedir para ser clonada
  // mais de uma vez em O(n log(n)) -> linked list
  {
    const oldId = step.id
    step.id = randomUUID()
    cache.set(oldId, step.id)
    cache.set(step.id, step.id)
  }

  // Atualiza o target
  if (typeof step.target === 'string') {
    step.target = cloneStep(step.target, cache, allSteps)
  } else if (step.target) {
    for (const [name, targetId] of Object.entries(step.target)) {
      step.target[name as keyof typeof step.target] = cloneStep(targetId, cache, allSteps)
    }
  }

  // Casos específicos para cada tipo de step, Ex: stepIds ou target do sendMessage
  switch (step.type) {
    case 'sequence':
      for (let i = 0; i < step.input.stepIds.length; i++) {
        step.input.stepIds[i] = cloneStep(step.input.stepIds[i]!, cache, allSteps)
      }
      break

    case 'send_message':
      if (step.input.target?.collectId) {
        step.input.target.collectId = cloneStep(step.input.target.collectId, cache, allSteps)
      }

      if (step.input.target?.timeoutId) {
        step.input.target.timeoutId = cloneStep(step.input.target.timeoutId, cache, allSteps)
      }

      if (step.input.target?.messageId) {
        // Id do backend, descartar o id antigo e criar na primeira execução
        step.input.target.messageId = undefined
      }

      // Id do backend, deixa para a primeira execução de step
      // criar o id
      if (step.input.target?.timeoutId) {
        step.input.target.timeoutId = undefined
      }

      if (
        step.input.message.type === 'button' &&
        step.input.message.buttons &&
        typeof step.target !== 'string'
      ) {
        const oldTarget = { ...step.target }
        const newTarget: Record<string, string> = {}

        if (oldTarget.default) newTarget.default = oldTarget.default

        for (const button of step.input.message.buttons) {
          const target = oldTarget[button.id]!
          button.id = nanoid(16)
          if (target) newTarget[button.id] = target
        }

        step.target = newTarget
      }

      break
  }

  return step.id
}

/**
 * Importa um fluxo e aplica os overrides
 */
export function importFlow(
  original: Selectable<Flows> & { steps: StepSchema[] },
  { stepOverrides, ...override }: ImportFlowsSchema,
  ownerId: string,
  log: FastifyBaseLogger | null,
): Selectable<Flows> & { steps: StepSchema[] } {
  const idsMap: Record<string, string> = {}
  const cloned = cloneFlow({ ...original, ...override, ownerId }, false, false, idsMap)

  // Aplica o override
  for (const clonedStep of cloned.steps) {
    const clonedOriginalId = idsMap[clonedStep.id]
    const overrideStep = stepOverrides.find((o) => clonedOriginalId === o.id)

    if (!overrideStep) {
      log?.error({ idsMap, clonedStep, cloned, original, override, ownerId })
      throw httpErrors.badRequest(`Missing override for step ${clonedOriginalId}`)
    }

    try {
      filterOwnedIds(clonedStep, overrideStep)
    } catch (error) {
      if (error instanceof FilterError) {
        throw httpErrors.badRequest(`Missing ${error.message} in step ${clonedOriginalId}`)
      }

      throw error
    }

    if (overrideStep.meta) {
      clonedStep.meta = overrideStep.meta
    }
  }

  return cloned
}
