import { setTimeout as setTimeoutAsync } from 'node:timers/promises'
import type { Errors } from '@clickmax/models/events'
import { api } from '@clickmax/sentry'
import type { Static, TSchema } from '@sinclair/typebox'
import { Ajv, type ValidateFunction } from 'ajv'
import addFormats from 'ajv-formats'
import { type Insertable, sql } from 'kysely'
import { serializeError } from 'serialize-error'
import { kClickMaxEvent } from './symbols.js'
import type {
  DispatcherConfig,
  DispatcherOptions,
  EventHandlerMap,
  ExtractedQueueEvent,
  Named,
  NamedEventMap,
} from './types.js'

/**
 * Dispatcher é a classe que gerencia os eventos e os handlers
 *
 * @template E arrays de eventos
 * @template C contexto para os event handlers
 */
export class Dispatcher<E extends Named<TSchema>[], C = void> {
  readonly handlers = {} as EventHandlerMap<E, C>
  readonly events = {} as NamedEventMap<E>
  readonly validatorMap = new WeakMap<E[number], ValidateFunction>()
  readonly ajv: Ajv

  /**
   * If the service is registered in the database
   */
  registered = false

  /**
   * When true no more listeners can be added
   */
  running = false

  /**
   * Promise that resolves when all runners are stopped
   */
  queueRunners: Promise<void> = Promise.resolve()

  constructor(readonly config: DispatcherConfig<E, C>) {
    this.config.batchSize ??= 100
    this.config.realtimeDelay ??= 1000
    this.config.normalDelay ??= 60 * 1000

    for (const event of config.events) {
      this.events[event[kClickMaxEvent] as E[number][typeof kClickMaxEvent]] = event
    }

    for (const handler of config.handlers) {
      const name = handler[kClickMaxEvent] as E[number][typeof kClickMaxEvent]

      if (!this.events[name]) {
        throw new Error(`Handler for event ${name} does not exist`)
      }

      if (this.handlers[name]) {
        throw new Error(`Handler for event ${name} already exists`)
      }

      this.handlers[name] = handler
    }

    this.ajv = new Ajv({
      strict: true,
      removeAdditional: 'all',
      logger: config.logger && {
        error: config.logger.error,
        log: config.logger.info,
        warn: config.logger.warn,
      },
    })

    //@ts-expect-error ajv-formats is not typed
    addFormats(this.ajv)
  }

  /**
   * Returns the OTEL tracer for this package.
   */
  protected getTracer() {
    return api.trace.getTracer('clickmax-events', '1.0.0')
  }

  /**
   * Valida o payload e envia-o para a fila
   *
   * @example
   *
   * ```ts
   * // Waits for the event to be enqueued
   * const message = await dispatcher.dispatch('index.v1', data, { mode: 'realtime', logger: request.log })
   *
   * // Dispatches the event and returns immediately
   * void dispatcher.dispatch('index.v1', data, { mode: 'realtime', logger: request.log })
   * ```
   */
  async dispatch<E2 extends E[number]>(
    event: E2[typeof kClickMaxEvent],
    data: Static<E2>,
    options: DispatcherOptions = {},
  ): Promise<{ id: string; createdAt: Date }> {
    const tracer = this.getTracer()
    const span = tracer.startSpan(`dispatch ${event}`, undefined, api.context.active())

    try {
      if (!this.registered) {
        throw new Error('Service not registered')
      }

      const eventSchema = this.events[event]

      if (!eventSchema) {
        throw new Error(`Attempt to dispatch event ${event} that is not registered`)
      }

      let validator = this.validatorMap.get(eventSchema)

      if (!validator) {
        validator = this.ajv.compile(eventSchema)
        this.validatorMap.set(eventSchema, validator)
      }

      if (!validator(data)) {
        ;(options.logger || this.config.logger)?.error(
          { event, errors: validator.errors },
          'Invalid event data',
        )

        throw new Error(`Invalid event data for ${event}`)
      }

      const traceContext = {}
      const context = api.trace.setSpan(api.context.active(), span)
      api.propagation.inject(context, traceContext)

      const insert = await this.insertEvent(event, data, options, traceContext)

      span.setAttributes({
        'custom.event_id': insert.id,
        'custom.event_name': event,
      })

      return insert
    } catch (error: any) {
      span.setStatus({ code: api.SpanStatusCode.ERROR, message: error.message })
      span.recordException(error)
      throw error
    } finally {
      span.end()
    }
  }

  /**
   * Inserts an event into the database
   */
  protected async insertEvent<E2 extends E[number]>(
    event: E2[typeof kClickMaxEvent],
    data: Static<E2>,
    { logger = this.config.logger, mode = 'normal', queueTo = 'all' }: DispatcherOptions,
    traceContext?: unknown,
  ) {
    const message = await this.config.eventsDb
      .insertInto('Messages')
      .values({ event, payload: data, traceContext })
      .returning(['id', 'createdAt'])
      .executeTakeFirstOrThrow()

    if (queueTo === 'all') {
      await this.config.eventsDb
        .insertInto('Queues')
        .columns(['realtime', 'serviceSlug', 'messageId'])
        .expression((eb) =>
          eb
            .selectFrom('Services')
            .select((eb) => [
              eb.lit(mode === 'realtime').as('realtime'),
              eb.ref('slug').as('serviceSlug'),
              eb.val(message.id).as('messageId'),
            ])
            .where(() => sql`${event} = ANY(events)`),
        )
        .execute()
    } else {
      const services = typeof queueTo === 'string' ? [queueTo] : queueTo

      await this.config.eventsDb
        .insertInto('Queues')
        .columns(['realtime', 'serviceSlug', 'messageId'])
        .values(
          services.map((serviceSlug) => ({
            realtime: mode === 'realtime',
            serviceSlug,
            messageId: message.id,
          })),
        )
        .execute()
    }

    logger?.debug({ messageId: message.id, mode, event }, 'Event dispatched')

    return message
  }

  /**
   * Returns the event keys
   */
  protected getEventKeys(): string[] {
    return Object.keys(this.handlers)
  }

  /**
   * Registra o serviço no banco de dados
   */
  async registerService() {
    const events = this.getEventKeys()

    await this.config.eventsDb
      .insertInto('Services')
      .values({ slug: this.config.serviceSlug, events })
      .onConflict((eb) => eb.column('slug').doUpdateSet({ lastPing: new Date(), events }))
      .execute()

    this.config.logger?.info('Service registered')

    this.registered = true
  }

  /**
   * @example
   *
   * ```ts
   * const dispatcher = new Dispatcher(options)
   *
   * // Start the dispatcher and closes in the end of this scope
   * const close = dispatcher.startListener()
   *
   * await close();
   * ```
   *
   * @returns a close function
   */
  startListener() {
    if (this.running) {
      throw new Error('Dispatcher already running')
    }

    this.running = true

    this.queueRunners = Promise.all([
      this.processQueue(this.config.normalDelay!, 'normal'),
      this.processQueue(this.config.realtimeDelay!, 'realtime'),
    ]) as unknown as Promise<void>

    this.config.logger?.info('Dispatcher started')
  }

  /**
   * Stops the runners
   */
  stopListener() {
    if (!this.running) {
      throw new Error('Dispatcher not running')
    }

    // stop the runners but does not cancel any processing
    process.nextTick(() => {
      this.running = false
    })

    this.config.logger?.info('Stopping dispatcher...')

    this.queueRunners.then(() => {
      this.config.logger?.info('Dispatcher stopped')
    })
  }

  private async processQueue(delay: number, mode: 'realtime' | 'normal') {
    do {
      const delayPromise = setTimeoutAsync(delay)

      try {
        await this.processQueueBatch(mode)
      } catch (error: any) {
        error.mode = mode
        this.config.logger?.error(error, 'Error processing queue stream')
      } finally {
        await delayPromise
      }
    } while (this.running)
  }

  private async processQueueBatch(mode: 'realtime' | 'normal'): Promise<void> {
    const queue = await this.config.eventsDb
      .updateTable('Queues')
      .set('status', 'processing')
      .from((eb) =>
        eb
          .selectFrom('Queues')
          .innerJoin('Messages', 'Queues.messageId', 'Messages.id')
          .select([
            'Queues.id as queueId',
            'Queues.serviceSlug',
            'Messages.event',
            'Messages.id as messageId',
            'Messages.payload',
            'Messages.traceContext',
          ])
          .where('Queues.realtime', '=', mode === 'realtime')
          .where('Queues.status', '=', 'pending')
          .where('Queues.serviceSlug', '=', this.config.serviceSlug)
          .limit(this.config.batchSize!)
          .forUpdate()
          .skipLocked()
          .as('data'),
      )
      .whereRef('Queues.id', '=', 'data.queueId')
      .returning([
        'data.queueId',
        'data.messageId',
        'data.serviceSlug',
        'data.traceContext',
        'data.event',
        'data.payload',
      ])
      .execute()

    const completed: string[] = []
    const missing: string[] = []
    const errors: { error: string; properties: any; queueId: string }[] = []

    if (mode === 'realtime') {
      await Promise.all(
        queue.map((message) => this.processTracedEvent(message, completed, missing, errors)),
      )
    } else {
      for (const message of queue) {
        await this.processTracedEvent(message, completed, missing, errors)
      }
    }

    await Promise.all([
      completed.length &&
        this.config.eventsDb
          .updateTable('Queues')
          .set('status', 'completed')
          .where('id', 'in', completed)
          .execute(),

      missing.length &&
        this.config.eventsDb.deleteFrom('Queues').where('id', 'in', missing).execute(),

      errors.length && this.config.eventsDb.insertInto('Errors').values(errors).execute(),

      errors.length &&
        this.config.eventsDb
          .updateTable('Queues')
          .set('status', 'failed')
          .where(
            'id',
            'in',
            errors.map((e) => e.queueId),
          )
          .execute(),
    ])

    // There's more to process, wait for the next batch
    if (queue.length === this.config.batchSize) {
      await this.processQueueBatch(mode)
    }
  }

  /**
   * Serializes the error to be inserted into the database
   */
  protected serializeError(error: unknown, queueId: string): Insertable<Errors> {
    return {
      queueId,
      error: serializeError(error),
    }
  }

  /**
   * Processa os eventos da fila e registra os erros
   */
  protected async processTracedEvent(
    event: ExtractedQueueEvent,
    completed: string[],
    missing: string[],
    errors: Insertable<Errors>[],
  ) {
    const tracer = this.getTracer()

    const context = event.traceContext
      ? api.propagation.extract(api.context.active(), event.traceContext)
      : api.context.active()

    const span = tracer.startSpan(
      `process ${event.event}`,
      {
        attributes: {
          'custom.event_id': event.messageId,
          'custom.event_name': event.event,
          'custom.event_queue_id': event.queueId,
          'custom.event_slug': event.serviceSlug,
        },
      },
      context,
    )

    try {
      await api.context.with(context, this.processEvent, this, event, completed, missing)
    } catch (error: any) {
      span.setStatus({ code: api.SpanStatusCode.ERROR, message: error.message })
      span.recordException(error)
      errors.push(this.serializeError(error, event.queueId))
    } finally {
      span.end()
    }
  }

  protected async processEvent(event: ExtractedQueueEvent, completed: string[], missing: string[]) {
    const handler = this.handlers[event.event as E[number][typeof kClickMaxEvent]]

    // No runners, delete the queue
    if (!handler) {
      missing.push(event.queueId)
      return
    }

    await handler(this.config.context!, event.payload, this)

    completed.push(event.queueId)
  }
}
