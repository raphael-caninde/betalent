import { Uuid } from '@clickmax/models/base'
import { type Static, Type } from '@sinclair/typebox'
import type { Job, Queue, Worker } from 'bullmq'

export type FlowInstanceQueue = Queue<FlowInstanceParamsSchema, FlowInstanceReturnSchema, string>
export type FlowInstanceWorker = Worker<FlowInstanceParamsSchema, FlowInstanceReturnSchema, string>
export type FlowInstanceJob = Job<FlowInstanceParamsSchema, FlowInstanceReturnSchema, string>

export type ScheduledFlowQueue = Queue<ScheduledFlowParamsSchema, void, string>
export type ScheduledFlowWorker = Worker<ScheduledFlowParamsSchema, void, string>
export type ScheduledFlowJob = Job<FlowInstanceParamsSchema, void, string>

// Tem que ser igual ao QueueParamsSchema de apps/worker/src/queue/schemas.ts
export type FlowInstanceParamsSchema = Static<typeof FlowInstanceParamsSchema>
export const FlowInstanceParamsSchema = Type.Object({
  flowId: Uuid,
  instanceIds: Type.Array(Uuid, { maxItems: 256 }),
  stepId: Uuid,
})

export type ScheduledFlowParamsSchema = Static<typeof ScheduledFlowParamsSchema>
export const ScheduledFlowParamsSchema = Type.Object({
  flowId: Uuid,
})

export type FlowInstanceReturnSchema = Static<typeof FlowInstanceReturnSchema>
export const FlowInstanceReturnSchema = Type.Object({
  scheduledJobs: Type.Number(),
  scheduled: Type.Number(),
  enqueuedJobs: Type.Number(),
  enqueued: Type.Number(),
  duration: Type.Number(),
  finished: Type.Number(),
  halted: Type.Number(),
  archived: Type.Boolean(),
  canceled: Type.Number(),
})
