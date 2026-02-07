import { listener } from '@clickmax/base-events'
import {
  HermesWhatsappInstanceConnectedV1,
  HermesWhatsappInstanceDisconnectedV1,
} from '@clickmax/hermes-events'
import { sql } from 'kysely'
import type { FlowsDispatcherContext } from '../events.js'

export const instanceDisconnectedListener = listener(
  HermesWhatsappInstanceDisconnectedV1,
  async (context: FlowsDispatcherContext, event) => {
    const flows = await disconnectLostWhatsappFlows(context, event)

    context.logger?.info(
      {
        disconnected: flows.length,
        ownerId: event.ownerId,
        phoneNumber: event.phoneNumber,
        allocationId: event.allocationId,
      },
      'Lost whatsapp instance, disconnected related flows',
    )
  },
)

export const instanceReconnectedListener = listener(
  HermesWhatsappInstanceConnectedV1,
  async (context: FlowsDispatcherContext, event) => {
    const flows = await reconnectLostWhatsappFlows(context, event)

    context.logger?.info(
      {
        reconnected: flows.length,
        ownerId: event.ownerId,
        phoneNumber: event.phoneNumber,
        allocationId: event.allocationId,
      },
      'Found whatsapp instance, reconnected related flows',
    )
  },
)

/**
 * Busca todos os fluxos com uma startStep que usa esse número de telefone e
 * os desconecta
 *
 * Este método é um direct coupling do FlowEngine.closeFlow só que em uma
 * query direta.
 */
export async function disconnectLostWhatsappFlows(
  context: FlowsDispatcherContext,
  event: { allocationId: string; ownerId: string; phoneNumber: string },
) {
  return context.flowsDb
    .with('FlowsWithWhatsapp', (eb) =>
      eb
        .selectFrom('Flows')
        .innerJoin('FlowsStep', 'Flows.id', 'FlowsStep.flowId')
        .where('Flows.ownerId', '=', event.ownerId)
        .where('Flows.mode', '=', 'active')
        .where((eb) =>
          eb.or([
            eb(sql`trigger_event_match ->> 'instanceAllocationId'`, '=', event.allocationId),
            eb(sql`input ->> 'whatsappInstanceAllocationId'`, '=', event.allocationId),
          ]),
        )
        .select(['Flows.id', 'mode']),
    )
    .updateTable('Flows')
    .set('mode', 'closed')
    .set('modeMeta', { locked: true, lostChat: event.phoneNumber })
    .from('FlowsWithWhatsapp')
    .whereRef('Flows.id', '=', 'FlowsWithWhatsapp.id')
    .returning('Flows.id')
    .execute()
}

/**
 * Reconecta os fluxos que foram desconectados por um número de telefone
 * específico
 *
 * Este método pode funcionar sem acesso ao engine por conta que repete exatamente
 * os mesmo comportamentos de FlowEngine.activateFlow dentro do switch do trigger
 * tipo `whatsapp`.
 */
export async function reconnectLostWhatsappFlows(
  context: FlowsDispatcherContext,
  event: { allocationId: string; ownerId: string; phoneNumber: string },
) {
  return (
    context.flowsDb
      // busca os flows que foram desconectados
      .with('FlowsWithWhatsapp', (eb) =>
        eb
          .selectFrom('Flows')
          .where('Flows.ownerId', '=', event.ownerId)
          .where('Flows.mode', '=', 'closed')
          .where(sql`"Flows".mode_meta ->> 'lostChat'`, '=', event.phoneNumber)
          .select(['id', 'mode']),
      )
      // atualiza os triggers (trigger_event_match)
      .with('UpdatedTriggers', (eb) =>
        eb
          .updateTable('FlowsStep')
          .from('FlowsWithWhatsapp')
          .whereRef('FlowsWithWhatsapp.id', '=', 'FlowsStep.flowId')
          .where('triggerEventMatch', '?', 'instanceAllocationId')
          .set(
            'triggerEventMatch',
            sql`jsonb_set(trigger_event_match, '{instanceAllocationId}', to_jsonb(${event.allocationId}::text))`,
          ),
      )
      // atualiza os steps (input)
      .with('UpdatedSteps', (eb) =>
        eb
          .updateTable('FlowsStep')
          .from('FlowsWithWhatsapp')
          .whereRef('FlowsWithWhatsapp.id', '=', 'FlowsStep.flowId')
          .where('input', '?', 'whatsappInstanceAllocationId')
          .set(
            'input',
            sql`jsonb_set(input, '{whatsappInstanceAllocationId}', to_jsonb(${event.allocationId}::text))`,
          ),
      )
      .updateTable('Flows')
      .set('mode', 'active')
      .set('modeMeta', null)
      .from('FlowsWithWhatsapp')
      .whereRef('Flows.id', '=', 'FlowsWithWhatsapp.id')
      .returning(['Flows.id'])
      .execute()
  )
}
