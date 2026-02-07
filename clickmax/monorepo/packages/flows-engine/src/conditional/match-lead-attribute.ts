import type { MatchLeadAttributeConditionalStepSchema } from '@clickmax/flows-elements'
import { type Leads, LeadsSchema } from '@clickmax/models/crm'
import { Type } from '@sinclair/typebox'
import type { ConditionalGenerator, ProcessorContext } from '../util/types.js'

/**
 * Todas as chaves válidas de um lead ()
 */
const LEAD_KEYS: string[] = Type.KeyOf(LeadsSchema)
  .anyOf.map((x) => x.const)
  .filter((x) => !x.match(/id$/i))

export async function* handleMatchLeadAttributeConditional(
  instanceIds: string[],
  ctx: ProcessorContext,
  conditional: MatchLeadAttributeConditionalStepSchema,
): ConditionalGenerator {
  if (!LEAD_KEYS.includes(conditional.name)) {
    throw new Error(`Invalid lead key: ${conditional.name}`)
  }

  const instances = await ctx.flowsDb
    .selectFrom('FlowInstances')
    .select(['id', 'state'])
    .where('id', 'in', instanceIds)
    .execute()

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

  const leads = await ctx.crmDb
    .selectFrom('Leads')
    .select('id')
    .select(`${conditional.name as keyof Leads} as field`)
    .where('id', 'in', [...leadInstanceMap.keys()])
    .stream()

  for await (const lead of leads) {
    const instanceId = leadInstanceMap.get(lead.id)

    if (!instanceId) {
      throw new Error(`Instance not found for lead ${lead.id}`)
    }

    // Remove instance from map to avoid processing it again
    leadInstanceMap.delete(lead.id)

    yield {
      instanceId,
      // Ex: o valor pode ser 'true' ou true
      // biome-ignore lint/suspicious/noDoubleEquals: comparação simples.
      next: `${lead.field == conditional.value || (lead.field === 'false' && conditional.value === false)}`,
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
