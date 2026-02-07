import { Dispatcher } from '@clickmax/base-events'
import { CrmTagLeadApplyV1, CrmTagLeadRemoveV1 } from '@clickmax/crm-events'
import {
  HermesWhatsappInstanceConnectedV1,
  HermesWhatsappInstanceDisconnectedV1,
} from '@clickmax/hermes-events'
import type { EventsKyselyDb } from '@clickmax/models/events'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { FastifyBaseLogger } from 'fastify'
import { instanceDisconnectedListener, instanceReconnectedListener } from './listeners/whatsapp.js'

export type FlowsDispatcher = ReturnType<typeof eventsDispatcherFactory>

export interface FlowsDispatcherContext {
  flowsDb: FlowsKyselyDb
  logger?: FastifyBaseLogger
}

export function eventsDispatcherFactory(
  mode: 'api' | 'worker',
  flowsDb: FlowsKyselyDb,
  eventsDb: EventsKyselyDb,
  logger: FastifyBaseLogger | undefined,
) {
  if (logger) {
    logger = logger.child({ name: 'FlowsEventsDispatcher' })
  }

  return new Dispatcher({
    events: [
      CrmTagLeadApplyV1,
      CrmTagLeadRemoveV1,
      HermesWhatsappInstanceConnectedV1,
      HermesWhatsappInstanceDisconnectedV1,
    ] as const,
    handlers: mode === 'api' ? [instanceDisconnectedListener, instanceReconnectedListener] : [],
    eventsDb: eventsDb,
    logger: logger,
    serviceSlug: 'flows-engine',
    context: {
      logger: logger,
      flowsDb,
    },
  })
}
