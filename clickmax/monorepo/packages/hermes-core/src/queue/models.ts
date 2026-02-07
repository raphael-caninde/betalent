import { Uuid } from '@clickmax/models/base'
import type { MessageMode } from '@clickmax/models/hermes'
import { type Static, Type } from '@sinclair/typebox'
import type { Job, Queue, Worker } from 'bullmq'

export type MessageJob = Job<MessageParamsSchema, void, MessageMode>
export type MessageQueue = Queue<MessageParamsSchema, void, MessageMode>
export type MessageWorker = Worker<MessageParamsSchema, void, MessageMode>

export type MessageParamsSchema = Static<typeof MessageParamsSchema>
export const MessageParamsSchema = Type.Object({
  messageId: Uuid,
})

export type ScheduledMessageJob = Job<ScheduledMessageParamsSchema, void, MessageMode>
export type ScheduledMessageQueue = Queue<ScheduledMessageParamsSchema, void, MessageMode>
export type ScheduledMessageWorker = Worker<ScheduledMessageParamsSchema, void, MessageMode>

export type ScheduledMessageParamsSchema = Static<typeof ScheduledMessageParamsSchema>
export const ScheduledMessageParamsSchema = Type.Object({
  messageId: Uuid,
})
