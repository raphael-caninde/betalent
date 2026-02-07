import EventEmitter, { on } from 'node:events'
import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { DelayedError, Worker } from 'bullmq'
import type { FastifyInstance } from 'fastify'
import type { Redis } from 'ioredis'
import type { PaymentsEventDispatcher } from '../events/dispatcher.js'
import { processJob } from '../processors/base.js'
import type { CoreServices } from '../services.js'
import type { ConfigurationSchema } from '../util/configuration.js'
import type { PaymentsLogger } from '../util/types.js'
import { ProcessorContext } from './context.js'
import { type JobTypes, JobTypesKeys, type PaymentsJob, type PaymentsWorkerType } from './models.js'

export class PaymentsWorker {
  readonly #workers = {} as Record<JobTypes, PaymentsWorkerType>

  constructor(
    private readonly db: ClickmaxKyselyDb,
    private readonly paymentsDb: PaymentsKyselyDb,
    private readonly productsDb: ProductsKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    private readonly apiDb: ApiKyselyDb,
    private readonly affiliatesDb: AffiliatesKyselyDb,
    private readonly connection: Redis,
    private readonly config: ConfigurationSchema,
    private readonly eventDispatcher: PaymentsEventDispatcher,
    private readonly paymentsServices: CoreServices,
    private readonly redis: Redis,
    private readonly queues: FastifyInstance['queues'],
    globalLogger: PaymentsLogger,
  ) {
    for (const type of JobTypesKeys) {
      const logger = globalLogger.child({ name: 'Worker', type })

      this.#workers[type] = new Worker(type, this.#handleJob.bind(this, logger), {
        connection: this.connection,
        prefix: this.config.CLICKMAX_REDIS_PAYMENTS_NAMESPACE,
        concurrency: this.config.CLICKMAX_PAYMENTS_JOB_CONCURRENCY,
      })

      this.#workers[type].on('error', (error) => {
        logger.error(error)
      })

      this.#workers[type].on('ready', () => {
        logger.info('Worker is ready')
      })

      this.#workers[type].on('progress', (job, progress) => {
        logger.debug({ progress, jobId: job.data }, 'Updating job progress')
      })

      this.#workers[type].on('failed', (job, error: any) => {
        // Defines some useful information for debugging
        error.jobId = job?.data.jobId
        error.type = type

        // logs to register the error
        logger.error(error, 'Fatal error in work processor')
      })
    }
  }

  async #handleJob(logger: PaymentsLogger, job: PaymentsJob, token?: string) {
    this.#testEmitter?.emit('job-start', job)

    const childLogger = logger.child({ type: job.data.type, jobId: job.data.jobId })

    try {
      await this.#processJob(childLogger, job, token)
    } catch (error) {
      if (error instanceof DelayedError) {
        childLogger.info({ delay: job.delay }, 'Job got delayed for later processing')
        throw error
      }
      this.#testEmitter?.emit('error', error)
      throw error
    }

    this.#testEmitter?.emit('job-end', job)
  }

  async #processJob(log: PaymentsLogger, job: PaymentsJob, token?: string): Promise<void> {
    const now = Date.now()

    log.info({ attempt: job.attemptsMade || undefined }, 'Processing job')

    const context = new ProcessorContext(
      this.db,
      this.paymentsDb,
      this.productsDb,
      this.crmDb,
      this.apiDb,
      log,
      this.eventDispatcher,
      this.config,
      this.paymentsServices,
      this.redis,
      this.queues,
      this.affiliatesDb,
      job,
      token,
    )

    await processJob(job.data, context)

    await context.updateProgress(1)

    if (job.data.type === 'checkout_offer' && job.timestamp) {
      const now = Date.now()
      const turnaround = now - job.timestamp
      log.info(`Job processed in ${turnaround / 1000} seconds since creation`)
      if (job.processedOn) {
        const processingTime = Date.now() - job.processedOn
        log.info(`Job processed in ${processingTime / 1000} seconds since processing began`)
      }
    }

    log.info({ duration: Date.now() - now }, 'Job fully processed')
  }

  async [Symbol.asyncDispose]() {
    for (const type of JobTypesKeys) {
      await this.#workers[type].close()
    }
  }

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
    return on(this.#testEmitter!, mode) as AsyncGenerator<[PaymentsJob], void, void>
  }
}
