import type { QueueJobs } from './jobs.js'
import type { FastifyQueues } from './types.js'

export function mockQueueJobs() {
  return {
    async add() {},
    async removeRepeatableByKey() {},
  } as unknown as QueueJobs<any>
}

export function mockFastifyQueues(): FastifyQueues {
  return {
    domain: mockQueueJobs(),
    email: mockQueueJobs(),
    scripts: mockQueueJobs(),
    page: mockQueueJobs(),
    plan: mockQueueJobs(),
    sale: mockQueueJobs(),
    webhook: mockQueueJobs(),
  }
}
