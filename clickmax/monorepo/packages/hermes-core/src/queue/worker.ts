import EventEmitter, { on } from 'node:events'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import {
  type HermesKyselyDb,
  type MessagePlatform,
  MessagePlatformKeys,
} from '@clickmax/models/hermes'
import { DelayedError, UnrecoverableError, Worker } from 'bullmq'
import type { Redis } from 'ioredis'
import type { HermesEventDispatcher } from '../events/dispatcher.js'
import { processMessage } from '../processors/base.js'
import type { ConfigurationSchema } from '../util/configuration.js'
import { InstanceTarget, setFailedMessageInstance } from '../util/messages.js'
import type { HermesLogger } from '../util/types.js'
import { ProcessorContext } from './context.js'
import type { MessageJob, MessageWorker } from './models.js'

export class HermesWorker {
  readonly #workers = {} as Record<MessagePlatform, MessageWorker>

  constructor(
    private readonly hermesDb: HermesKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    private readonly connection: Redis,
    private readonly config: ConfigurationSchema,
    private readonly hermesEventDispatcher: HermesEventDispatcher,
    globalLogger: HermesLogger,
  ) {
    for (const platform of MessagePlatformKeys) {
      const logger = globalLogger.child({ name: 'Worker', platform })

      this.#workers[platform] = new Worker(platform, this.#handleJob.bind(this, logger, platform), {
        connection: this.connection,
        prefix: this.config.CLICKMAX_REDIS_HERMES_NAMESPACE,
        concurrency: this.config.CLICKMAX_HERMES_JOB_CONCURRENCY,
      })

      this.#workers[platform].on('error', (error) => {
        logger.error(error)
      })

      this.#workers[platform].on('ready', () => {
        logger.info('Worker is ready')
      })

      this.#workers[platform].on('progress', (job, progress) => {
        logger.debug({ progress, messageId: job.data.messageId }, 'Updating job progress')
      })

      this.#workers[platform].on('failed', (job, error: any) => {
        // Defines some useful information for debugging
        error.messageId = job?.data.messageId
        error.platform = platform
        error.mode = job?.name

        // logs to register the error
        logger.error(error, 'Fatal error in work processor')
      })
    }
  }

  async #handleJob(
    logger: HermesLogger,
    platform: MessagePlatform,
    job: MessageJob,
    token?: string,
  ) {
    this.#testEmitter?.emit('job-start', job)

    logger = logger.child({ mode: job.name, messageId: job.data.messageId })

    try {
      await this.#processJob(logger, platform, job, token)
    } catch (error) {
      if (error instanceof DelayedError) {
        logger.info({ delay: job.delay }, 'Job got delayed for later processing')
        throw error
      }

      if (
        // Se é a ultima step do retry, defina o status para failed
        job.attemptsMade + 1 >= (job.opts.attempts || 0) ||
        // no more attempts will be made
        error instanceof UnrecoverableError
      ) {
        await this.#handleFailedJob(job, logger, error)
      }

      this.#testEmitter?.emit('error', error)
      throw error
    }

    this.#testEmitter?.emit('job-end', job)
  }

  async #processJob(
    log: HermesLogger,
    platform: MessagePlatform,
    job: MessageJob,
    token?: string,
  ): Promise<void> {
    const now = Date.now()

    log.info({ attempt: job.attemptsMade || undefined }, 'Processing message')

    const context = new ProcessorContext(
      this.hermesDb,
      this.crmDb,
      log,
      this.hermesEventDispatcher,
      this.config,
      job,
      token,
    )

    await processMessage(job.name, platform, job.data, context)

    await context.updateProgress(1)

    log.info({ duration: Date.now() - now }, 'Message fully processed')
  }

  /**
   * Muda todas as mensagens enviadas para o estado de falha
   */
  async #handleFailedJob(job: MessageJob, log: HermesLogger, error: unknown): Promise<void> {
    const updated = await setFailedMessageInstance(
      this.hermesDb,
      error,
      InstanceTarget.QUEUED,
      job.data.messageId,
      null,
      null,
    )

    log.warn(
      { errored: updated.numUpdatedRows },
      'Message could not be sent for all attempts, updating instances to failed',
    )
  }

  async [Symbol.asyncDispose]() {
    for (const platform of MessagePlatformKeys) {
      await this.#workers[platform].close()
    }
  }

  // test stuff

  /**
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
  setupListener() {
    this.#testEmitter = new EventEmitter()
  }

  /** @internal */
  listen(mode: 'job-start' | 'job-end') {
    return on(this.#testEmitter!, mode) as AsyncGenerator<[MessageJob], void, void>
  }
}
