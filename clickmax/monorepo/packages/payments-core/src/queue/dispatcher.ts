import { randomUUID } from 'node:crypto'
import { httpErrors } from '@fastify/sensible'
import { Queue, Worker } from 'bullmq'
import parser from 'cron-parser'
import type { Redis } from 'ioredis'
import type { Selectable } from 'kysely'
import { calculateDelay } from '../util/calculateDelay.js'
import { type ConfigurationSchema, DEFAULT_JOB_OPTIONS } from '../util/configuration.js'
import { SCHEDULER_QUEUE_NAME } from '../util/constants.js'
import type { PaymentsLogger } from '../util/types.js'
import {
  JobTypes,
  JobTypesKeys,
  type PaymentsParamsSchema,
  type PaymentsQueue,
  type ScheduledPaymentsParamsSchema,
  type ScheduledPaymentsQueue,
  type ScheduledPaymentsWorkerType,
} from './models.js'

type Jobs = any

export class JobDispatcher {
  /** Mapa de queue por plataforma */
  readonly queues = {} as Record<JobTypes, PaymentsQueue>

  readonly #scheduledQueue: ScheduledPaymentsQueue
  readonly #scheduledWorker: ScheduledPaymentsWorkerType

  readonly #logger: PaymentsLogger

  constructor(logger: PaymentsLogger, config: ConfigurationSchema, connection: Redis) {
    this.#logger = logger.child({ name: 'Dispatcher' })
    // cria as queues de plataforma
    for (const type of JobTypesKeys) {
      this.queues[type] = new Queue(type, {
        connection,
        prefix: config.CLICKMAX_REDIS_PAYMENTS_NAMESPACE,
        defaultJobOptions: DEFAULT_JOB_OPTIONS,
      })

      this.queues[type].on('error', (error) => {
        this.#logger.error(error)
      })
    }

    // cria a queue e worker de agendamento de envio de jobs
    this.#scheduledQueue = new Queue(SCHEDULER_QUEUE_NAME, {
      connection,
      prefix: config.CLICKMAX_REDIS_PAYMENTS_NAMESPACE,
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })

    this.#scheduledWorker = new Worker(
      SCHEDULER_QUEUE_NAME,
      async (job) => this.#handleScheduledJob(job.data),
      {
        connection,
        prefix: config.CLICKMAX_REDIS_PAYMENTS_NAMESPACE,
        // Raro ter mais de um job agendada ao mesmo tempo, porém o serviço de iniciar
        // o schedule será curto e de leve processamento.
        concurrency: 5,
      },
    )

    this.#scheduledWorker.on('ready', () => {
      this.#logger.info('ScheduledWorker is ready')
    })

    this.#scheduledWorker.on('error', (error) => {
      this.#logger.error(error)
    })

    this.#scheduledQueue.on('error', (error) => {
      this.#logger.error(error)
    })
  }

  /**
   * Envia um job para a fila
   *
   * @returns true se o job foi enviada imediatamente, false se foi agendada
   */
  async sendJob(data: PaymentsParamsSchema | ScheduledPaymentsParamsSchema) {
    let jobId: string = data.jobId ?? randomUUID()

    if (data.type === 'cart_abandonment') {
      const cartAbandonmentData = data as PaymentsParamsSchema
      const delayedJobs = await this.queues[cartAbandonmentData.type].getDelayed()

      const job = delayedJobs.find((job) => {
        //@ts-expect-error
        const eventData = job.data.data?.eventData
        const dataEventData = data.data.eventData
        return eventData?.email === dataEventData.email
      })

      if (job) {
        this.#logger.info(
          {
            type: cartAbandonmentData.type,
            data: cartAbandonmentData.data,
            jobId: job.data.jobId,
          },
          `Removing job ${job.data.jobId}`,
        )
        await job.remove()
      }
    }

    const scheduledJobs = ['trial_expired', 'single_purchase_renewal', 'pending_pix']

    if (scheduledJobs.includes(data.type)) {
      const [scheduledJob] = await this.queues[data.type].getDelayed()
      jobId = scheduledJob?.data.jobId ?? jobId
    }

    if (data.type === JobTypes.plans_subscription_cancel_or_pause) {
      const [scheduledJob] = await this.queues[data.type].getDelayed()
      jobId = scheduledJob?.data.jobId ?? jobId
    }

    this.#logger.info(
      {
        type: data.type,
        data: data.data,
        jobId,
        cronTime: 'cronTime' in data ? data.cronTime : '',
        delay: 'delay' in data ? data.delay : '',
      },
      'Enqueueing job',
    )
    if ('cronTime' in data) {
      await this.#createAndEnqueueScheduledJobGroup({ ...data, jobId })
      return true
    }
    await this.#createAndEnqueueJobGroup({ ...data, jobId })
    return true
  }

  /**
   * Remove o job da schedule de ser enviado
   */
  async descheduleJob(job: Pick<Selectable<Jobs>, 'scheduledJobId' | 'id'>) {
    if (!job.scheduledJobId) {
      throw httpErrors.preconditionFailed('Job not scheduled')
    }

    const result = await this.#scheduledQueue.remove(job.scheduledJobId)

    if (result !== 1) {
      throw httpErrors.failedDependency('Job already being sent')
    }
  }

  /**
   * Responsável por lidar com o job agendado
   */
  async #handleScheduledJob(data: PaymentsParamsSchema) {
    this.#logger.info('Activating scheduled job')
    await this.#createAndEnqueueJobGroup(data)
  }

  /**
   * Cria um grupo de jobs e os joga na fila
   */
  async #createAndEnqueueJobGroup(data: PaymentsParamsSchema) {
    let delay = 0
    if (data.delay) {
      delay = calculateDelay({ ...data.delay })
    }

    await this.queues[data.type].add(data.type, data, {
      jobId: data.jobId,
      removeOnComplete: { count: 500 },
      delay,
    })

    const scheduledTime = new Date(Date.now() + delay)

    this.#logger.info(
      {
        type: data.type,
        data: data.data,
        jobId: data.jobId,
        delay: delay,
        scheduledTime: delay ? scheduledTime.toLocaleString() : '',
      },
      `Enqueued job instances. ${
        delay ? `Job will be sent at ${scheduledTime.toLocaleString()}` : 'Job was sent immediately'
      } `,
    )
  }

  /**
   * Cria um grupo de jobs e os joga na fila de forma agendada
   */
  async #createAndEnqueueScheduledJobGroup(data: ScheduledPaymentsParamsSchema) {
    await this.queues[data.type].upsertJobScheduler(
      data.jobId as string,
      { pattern: data.cronTime },
      { data },
    )

    const interval = parser.parseExpression(data.cronTime)
    const nextRun = interval.next().toDate()

    const logInfo = `Enqueued job instances. Next "${data.type}" job will be sent at ${nextRun.toLocaleString()}`

    this.#logger.info(
      { type: data.type, data: data.data, jobId: data.jobId, cronTime: data.cronTime },
      logInfo,
    )
  }

  /**
   * Finaliza a queue de cada plataforma
   */
  async [Symbol.asyncDispose]() {
    await this.#scheduledWorker.close()
    await this.#scheduledQueue.close()

    for (const queue of JobTypesKeys) {
      await this.queues[queue].close()
    }
  }

  /**
   * Método que limpa todos os jobs da fila de execução
   *
   * @internal
   */
  async obliterate() {
    await this.#scheduledQueue.obliterate({ force: true })

    for (const queue of JobTypesKeys) {
      await this.queues[queue].obliterate({ force: true })
    }
  }
}
