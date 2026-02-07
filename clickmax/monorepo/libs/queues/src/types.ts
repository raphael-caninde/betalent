import type { QueueJobs } from './jobs.js'
import type { DomainQueue } from './queues/domain.js'
import type { EmailQueue } from './queues/email.js'
import type { PageQueue } from './queues/page.js'
import type { PlanQueue } from './queues/plan.js'
import type { SaleQueue } from './queues/sale.js'
import type { ScriptsQueue } from './queues/scripts.js'
import type { WebhookQueue } from './queues/webhook.js'

export type QueueNames = {
  domain: DomainQueue
  email: EmailQueue
  scripts: ScriptsQueue
  page: PageQueue
  plan: PlanQueue
  sale: SaleQueue
  webhook: WebhookQueue
}

export type FastifyQueues = {
  [K in keyof QueueNames]: QueueJobs<K>
}

export type QueuesConfig = {
  [K in keyof QueueNames]?: {
    [key in keyof QueueNames[K]]?: boolean
  }
}
