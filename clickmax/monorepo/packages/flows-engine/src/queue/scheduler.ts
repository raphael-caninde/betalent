import { randomUUID } from 'node:crypto'
import { httpErrors } from '@fastify/sensible'
import { Queue, Worker } from 'bullmq'
import type { Redis } from 'ioredis'
import {
  type ConfigurationSchema,
  DEFAULT_JOB_OPTIONS,
  SCHEDULER_QUEUE_NAME,
} from '../util/configuration.js'
import type { ScheduledFlowQueue, ScheduledFlowWorker } from '../util/schemas.js'
import type { EngineLogger } from '../util/types.js'

/**
 * Classe que se comunica com a fila de flows agendados.
 */
export class QueueScheduler {
  /**
   * Queue responsável por iniciar flows agendados.
   */
  readonly schedulerQueue: ScheduledFlowQueue

  /**
   * Worker responsável por iniciar flows agendados.
   */
  readonly #schedulerWorker: ScheduledFlowWorker

  constructor(
    private readonly config: ConfigurationSchema,
    private readonly connection: Redis,
    private readonly logger: EngineLogger,

    /** @internal */
    public startScheduledFlow?: (flowId: string) => Promise<void>,
  ) {
    this.logger = this.logger.child({ name: 'Scheduler' })

    this.schedulerQueue = new Queue(SCHEDULER_QUEUE_NAME, {
      connection: this.connection,
      prefix: this.config.CLICKMAX_REDIS_FLOWS_NAMESPACE,
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })

    this.#schedulerWorker = new Worker(
      SCHEDULER_QUEUE_NAME,
      async (job) => this.startScheduledFlow!(job.data.flowId),
      {
        connection: this.connection,
        prefix: this.config.CLICKMAX_REDIS_FLOWS_NAMESPACE,
        // Raro ter mais de um flow agendado ao mesmo tempo, porém o serviço de iniciar
        // o flow será curto e de leve processamento.
        concurrency: 5,
      },
    )

    // TODO: Ouvir mais eventos importantes
    this.#schedulerWorker.on('error', (error) => {
      this.logger.error(error)
    })

    this.#schedulerWorker.on('ready', () => {
      this.logger.info('SchedulerWorker is ready')
    })

    this.schedulerQueue.on('error', (error) => {
      this.logger.error(error)
    })
  }

  /**
   * Adiciona um flow para ser iniciado em um determinado tempo.
   *
   * @returns o id do job caso precise ser cancelado futuramente
   */
  async scheduleFlow(flow: { name: string; id: string }, until: Date) {
    const jobId = randomUUID()

    await this.schedulerQueue.add(
      flow.name,
      { flowId: flow.id },
      {
        // diferença entre a data de agora e a data de inicio do flow
        delay: Math.max(0, until.getTime() - Date.now()),
        jobId,
      },
    )

    return jobId
  }

  /**
   * Remove um flow da schedule de ser executado para poder ser editável novamente
   */
  async descheduleFlow(flowScheduledJobId: string) {
    const result = await this.schedulerQueue.remove(flowScheduledJobId)

    if (result !== 1) {
      throw httpErrors.conflict('Could not deschedule flow')
    }
  }

  async getScheduleJobById(uuid: string) {
    return await this.schedulerQueue.getJob(uuid)
  }

  async getJobById(uuid: string) {
    return await this.schedulerQueue.getJob(uuid)
  }

  async getJobs() {
    return await this.schedulerQueue.getJobs()
  }

  /**
   * Finaliza a conexão com o Redis e a fila de execução
   */
  async [Symbol.asyncDispose]() {
    await this.#schedulerWorker.close()
    await this.schedulerQueue.close()
  }

  /**
   * @internal Método que limpa todos os jobs da fila de execução
   */
  async obliterate() {
    await this.schedulerQueue.obliterate({ force: true })
  }
}
