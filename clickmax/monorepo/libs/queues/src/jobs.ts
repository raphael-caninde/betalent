import { type DefaultJobOptions, type JobsOptions, Queue, type QueueOptions } from 'bullmq'
import type { FastifyBaseLogger } from 'fastify'
import type { QueueNames, QueuesConfig } from './types.js'

export class QueueJobs<
  N extends keyof QueueNames = keyof QueueNames,
  K extends QueueNames[N] = QueueNames[N],
> {
  // TODO: Tem como melhorar esse tipo com um record [j in K]:
  private readonly jobs: Record<keyof K, Queue<any, void>>
  private readonly queue: string
  private readonly logger: FastifyBaseLogger

  constructor(
    queue: string,
    queueConfig: QueuesConfig[N],
    connection: QueueOptions['connection'],
    logger: FastifyBaseLogger,
    prefix?: string,
  ) {
    this.queue = queue
    this.logger = logger
    this.jobs = {} as any

    for (const key of Object.keys(queueConfig!)) {
      this.jobs[key as keyof K] = new Queue(`${this.queue}.${key}`, {
        connection,
        ...(prefix ? { prefix: `{${prefix}}` } : {}),
        defaultJobOptions: DEFAULT_JOB_OPTIONS,
      })
    }
  }

  private queueName(key: keyof K & string): any {
    return `${this.queue}.${key}`
  }

  async getDelayed<I extends keyof K & string>(key: I): Promise<K[I][]> {
    return this.jobs[key].getDelayed()
  }

  /**
   * Adds a job to the queue and returns the job ID.
   *
   * This function never throws
   */
  async add<I extends keyof K & string>(key: I, data: K[I], config?: JobsOptions): Promise<void> {
    try {
      await this.jobs[key].add(this.queueName(key), data, config)
    } catch (error) {
      this.logger.error(error, `Could not add job to queue ${key}`)
    }
  }

  async removeRepeatableByKey<I extends keyof K & string>(key: I) {
    const repeatableJobs = await this.jobs[key].getJobSchedulers()
    await Promise.all(repeatableJobs.map((job) => this.jobs[key].removeJobScheduler(job.key)))
  }
}

const DEFAULT_JOB_OPTIONS: DefaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 10000,
  },
  removeOnComplete: {
    count: 10000,
  },
  removeOnFail: {
    count: 30000,
  },
}
