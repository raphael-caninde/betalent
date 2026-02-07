import EventEmitter, { on } from 'node:events'
import { setTimeout } from 'node:timers/promises'
import { Dispatcher, type ExtractedQueueEvent } from '@clickmax/base-events'
import { TriggerChannels, TriggerEvents } from '@clickmax/flows-elements'
import type { EventsKyselyDb } from '@clickmax/models/events'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { ConfigurationSchema } from '../util/configuration.js'
import type { EngineLogger } from '../util/types.js'

/**
 * Classe responsável por buscar eventos importantes e iniciar ou resumir fluxos
 */
export class EventScourer extends Dispatcher<any[], void> {
  readonly #logger: EngineLogger

  constructor(
    private readonly flowsDb: FlowsKyselyDb,
    private readonly configSchema: ConfigurationSchema,
    eventsDb: EventsKyselyDb,
    logger: EngineLogger,
    private readonly createInstanceForEvent: (
      flowId: string,
      flowName: string,
      ownerId: string,
      triggerStepId: string,
      payload: any,
    ) => Promise<void>,
  ) {
    logger = logger.child({ name: 'Scourer' })

    super({
      eventsDb,
      serviceSlug: configSchema.CLICKMAX_FLOWS_EVENTS_NAMESPACE,
      logger,
      events: [],
      handlers: [],
      normalDelay: configSchema.CLICKMAX_EVENTS_NORMAL_DELAY,
      realtimeDelay: configSchema.CLICKMAX_EVENTS_REALTIME_DELAY,
    })

    this.#logger = logger

    this.startListener()

    // Pode ser async pois raramente o numero de eventos vai mudar
    void this.registerService().catch((err) => logger.error(err))
  }

  /**
   * Extende o dispatcher para finalizar o pooling e espera que todas as queues terminem
   */
  [Symbol.asyncDispose]() {
    this.stopListener()
    return this.queueRunners
  }

  /**
   * Este event emitter não registra nenhum evento e pega apenas os eventos de tipo
   * trigger definidos no flows-models
   */
  override getEventKeys() {
    return [...TriggerEvents, ...TriggerChannels]
      .map((t) => t.properties?.triggerEvent?.const)
      .filter(Boolean)
  }

  /**
   * Cruza os dados do evento com qualquer trigger que possa dar match
   */
  protected override async processEvent(
    event: ExtractedQueueEvent,
    completedQueueIds: string[],
    missing: string[],
  ): Promise<void> {
    const start = Date.now()

    // Garante que todos os eventos tenham um leadId
    // que é o único requisito para um trigger
    if (!event.payload.leadId) {
      this.#logger.warn(event, 'Received event without leadId')
      this.#testEmitter?.emit('event-missing', event)
      return
    }

    const queries = await this.flowsDb
      .selectFrom('FlowsStep')
      .innerJoin('Flows', 'FlowsStep.flowId', 'Flows.id')
      .where('Flows.mode', '=', 'active')
      .where('type', '=', 'trigger')
      .where('triggerEvent', '=', event.event)
      .where('triggerEventMatch', '<@', event.payload)
      .where('target', 'is not', null)
      .select([
        'FlowsStep.target',
        'Flows.id as flowId',
        'FlowsStep.id as stepId',
        'Flows.name as flowName',
        'Flows.ownerId',
      ])
      .execute()

    // Nenhum trigger deu match, pode excluir a queue
    if (queries.length === 0) {
      missing.push(event.queueId)
      this.#testEmitter?.emit('event-missing', event)
      return
    }

    this.#testEmitter?.emit('event-found', event)

    // Possivelmente será apenas uma query que deu match
    for (const query of queries) {
      await this.createInstanceForEvent(
        query.flowId,
        query.flowName,
        query.ownerId,
        query.stepId,
        event.payload,
      )
    }

    completedQueueIds.push(event.queueId)

    this.#logger.info(
      {
        event: event.event,
        missing: missing.length,
        completed: completedQueueIds.length,
        duration: Date.now() - start,
      },
      'Scoured event',
    )
  }

  // test stuff

  /**
   *
   * não é definido sempre para evitar que em prod o EventEmitter tenha que
   * cuidar de backpressure quando nem terá eventos sendo consumidos
   *
   * @internal
   */
  #testEmitter?: EventEmitter

  /**
   * Habilita o {@link listen} para ouvir eventos de job
   *
   * @internal
   */
  public setupListener() {
    this.#testEmitter = new EventEmitter()
  }

  /** @internal */
  public listen(mode: 'event-found' | 'event-missing') {
    return on(this.#testEmitter!, mode) as AsyncGenerator<
      [{ event: string; payload: any; queueId: string }],
      void,
      void
    >
  }

  /** @internal inserts events after 50ms to simulate delay */
  override readonly insertEvent: Dispatcher<any>['insertEvent'] = async (a, b, c) => {
    await setTimeout(
      Math.max(
        this.configSchema.CLICKMAX_EVENTS_REALTIME_DELAY,
        this.configSchema.CLICKMAX_EVENTS_NORMAL_DELAY,
      ) * 2,
    )

    return super.insertEvent(a, b, c)
  }
}
