import type { BelongsToListConditionalStepSchema } from '@clickmax/flows-elements'
import { CrmQueries } from '@clickmax/models/crm'
import type { ConditionalGenerator, ProcessorContext } from '../util/types.js'

export async function* handleBelongsToListConditional(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: BelongsToListConditionalStepSchema,
): ConditionalGenerator {
  ctx.log.debug({
    instanceIds,
    conditional: conditional.type,
  })

  const [list, instances] = await Promise.all([
    ctx.crmDb
      .selectFrom('Lists')
      .select(['filter', 'ownerId'])
      .where('id', '=', conditional.listId)
      .executeTakeFirstOrThrow(),

    ctx.flowsDb
      .selectFrom('FlowInstances')
      .select(['id', 'state'])
      .where('id', 'in', instanceIds)
      .execute(),
  ])

  const leadInstanceMap = new Map<string, string>()

  // Filtra por instancias sem Id
  for (const instance of instances) {
    if (instance.state.leadId) {
      leadInstanceMap.set(instance.state.leadId, instance.id)
    } else {
      yield {
        instanceId: instance.id,
        next: `${false}`,
      }
    }
  }

  for await (const lead of CrmQueries.streamLeadIdsInLists(ctx.crmDb, [list], list.ownerId)) {
    const instanceId = leadInstanceMap.get(lead.id)

    if (!instanceId) {
      continue
    }

    // Remove instance from map to avoid processing it again
    leadInstanceMap.delete(lead.id)

    yield {
      instanceId,
      next: `${true}`,
    }

    // No need to continue if all instances have been processed
    if (leadInstanceMap.size === 0) {
      break
    }
  }

  // Missing leads
  for (const instanceId of leadInstanceMap.values()) {
    yield {
      instanceId,
      next: `${false}`,
    }
  }
}
