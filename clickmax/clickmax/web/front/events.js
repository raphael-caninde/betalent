import { Dispatcher } from '@clickmax/base-events'
import { PageServerPageAccessV1 } from '@clickmax/page-server-events'
import { CrmLeadCreateV1, CrmTagApplyV1, CrmLeadUpdateV1 } from '@clickmax/crm-events'

export function createDispatcher(
  eventsDb,
  logger,
) {
  return new Dispatcher({
    events: [PageServerPageAccessV1, CrmTagApplyV1, CrmLeadCreateV1, CrmLeadUpdateV1],
    handlers: [],
    eventsDb,
    serviceSlug: 'page-server',
    logger,
    context: {},
  })
}
