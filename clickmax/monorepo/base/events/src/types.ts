import type { EventsKyselyDb } from '@clickmax/models/events'
import type { Static, TSchema } from '@sinclair/typebox'
import type { BaseLogger } from 'pino'
import type { Dispatcher } from './dispatcher.js'
import { kClickMaxEvent } from './symbols.js'

/**
 * Um objeto ou função que pertence a um evento
 */
export type Named<A, N extends string = string> = A & { [kClickMaxEvent]: N }

/**
 * Um event handler é uma função async ou sync que recebe um contexto e os dados do evento
 */
export type EventHandler<E extends Named<TSchema>, Ctx> = (
  ctx: Ctx,
  data: Static<E>,
  dispatcher: Dispatcher<E[], Ctx>,
) => Promise<void> | void

/**
 * Um mapa de handlers de eventos: `name -> handlers`
 *
 * @template E arrays de eventos
 * @template C contexto para os event handlers
 */
export type EventHandlerMap<E extends Named<TSchema>[], C = void> = {
  [K in E[number][typeof kClickMaxEvent]]?: EventHandler<E[number], C>
}

/**
 * Um mapa de handlers de eventos: `name -> Named<TSchema>`
 *
 * @template E arrays de eventos
 * @template C contexto para os event handlers
 */
export type NamedEventMap<E extends Named<TSchema>[]> = {
  [K in E[number][typeof kClickMaxEvent]]?: E[number]
}

/**
 * Opções para um objeto
 *
 * @template E arrays de eventos
 * @template C contexto para os event handlers
 */
export type DispatcherConfig<E extends Named<TSchema>[], C = void> = {
  /**
   * Banco de dados do events
   */
  eventsDb: EventsKyselyDb

  /**
   * Service name
   */
  serviceSlug: string

  /**
   * List of all events this dispatch can handle
   */
  events: E

  /**
   * List of all handlers to register
   */
  handlers: Named<
    EventHandler<Named<any, E[number][typeof kClickMaxEvent]>, C>,
    E[number][typeof kClickMaxEvent]
  >[]

  /**
   * Logger para o dispatcher
   */
  logger?: BaseLogger

  /**
   * Context to be passed to all event handlers
   *
   * @default {}
   */
  context?: C

  /**
   * Queue batch size
   * @default 100
   */
  batchSize?: number

  /**
   * Realtime queue
   * @default 1000 ms (1s)
   */
  realtimeDelay?: number

  /**
   * Delayed queue
   * @default 60000 ms (1m)
   */
  normalDelay?: number
}

/**
 * Dispatcher options
 */
export interface DispatcherOptions {
  /**
   * Dispatcher execution mode. Normally realtime is 1s and normal is 1m delay
   *
   * @default 'normal'
   */
  mode?: 'realtime' | 'normal'

  /**
   * Specific logger for this dispatch, if not provided it will use the default logger.
   *
   * If the event is dispatched inside a request context, please use `request.log` here.
   *
   * @default <default logger>
   */
  logger?: BaseLogger | null

  /**
   * For which services this event should be dispatched to.
   *
   * @default 'all'
   */
  queueTo?: 'all' | string | string[]
}

/**
 * Event extracted to process
 */
export type ExtractedQueueEvent = {
  event: string
  serviceSlug: string
  payload: any
  queueId: string
  messageId: string
  traceContext?: unknown
}
