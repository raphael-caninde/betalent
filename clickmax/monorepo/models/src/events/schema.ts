import { Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
import { assertSchema, DateSchema, MakeEnum, Nullable, Uuid } from '../base/schema.js'
import {
  type Errors,
  type EventsMessages,
  QueueStatus,
  type Queues,
  type Services,
} from './types.js'

export const ServiceSlugSchema = Type.String({ maxLength: 16 })
export const EventNameSchema = Type.String({ maxLength: 64 })

assertSchema<typeof ServicesSchema, Selectable<Services>>(true)
export const ServicesSchema = Type.Object({
  slug: ServiceSlugSchema,
  events: Type.Array(EventNameSchema),
  createdAt: DateSchema,
  lastPing: DateSchema,
})

assertSchema<typeof MessagesSchema, Selectable<EventsMessages>>(true)
export const MessagesSchema = Type.Object({
  id: Uuid,
  event: EventNameSchema,
  traceContext: Nullable(Type.Unknown()),
  payload: Type.Unknown(),
  createdAt: DateSchema,
})

export const QueueStatusEnum = MakeEnum(QueueStatus)

assertSchema<typeof QueuesSchema, Selectable<Queues>>(true)
export const QueuesSchema = Type.Object({
  id: Uuid,
  status: QueueStatusEnum,
  realtime: Type.Boolean(),
  serviceSlug: ServiceSlugSchema,
  messageId: Uuid,
})

assertSchema<typeof ErrorsSchema, Selectable<Errors>>(true)
export const ErrorsSchema = Type.Object({
  id: Uuid,
  error: Type.Unknown(),
  queueId: Uuid,
  createdAt: DateSchema,
})
