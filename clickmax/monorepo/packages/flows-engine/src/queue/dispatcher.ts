import 'bullmq'
import { randomUUID } from 'node:crypto'
import { CMConstants } from '@clickmax/constants'
import { Queue } from 'bullmq'
import type { Redis } from 'ioredis'
import { toChunks } from '../util/array.js'
import {
  type ConfigurationSchema,
  DEFAULT_JOB_OPTIONS,
  INSTANCES_QUEUE_NAME,
} from '../util/configuration.js'
import { CANCELLABLE_JOB_TYPES } from '../util/constants.js'
import type { InstancesToScheduleMap } from '../util/maps.js'
import type { FlowInstanceQueue } from '../util/schemas.js'
import type { EngineLogger, JobToCreate } from '../util/types.js'

/**
 * Classe que se comunica com a fila de execução
 */
export class QueueDispatcher {
  readonly #logger: EngineLogger

  /**
   * Fila de execução de instancias de flows
   */
  readonly instanceQueue: FlowInstanceQueue

  constructor(
    private readonly config: ConfigurationSchema,
    connection: Redis,
    logger: EngineLogger,
  ) {
    logger = logger.child({ name: 'Dispatcher' })

    this.instanceQueue = new Queue(INSTANCES_QUEUE_NAME, {
      connection,
      prefix: config.CLICKMAX_REDIS_FLOWS_NAMESPACE,
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })

    // TODO: Ouvir mais eventos importantes
    this.instanceQueue.on('error', (error) => {
      logger.error(error)
    })

    this.#logger = logger
  }

  /**
   * Cria um job para ser executado na fila de execução de instancias
   *
   * **Espera-se que a quantidade de instances seja menor que {@link ConfigurationSchema.CLICKMAX_FLOWS_INSTANCES_PER_STEP}**
   */
  createJobForInstances(
    flowName: string,
    flowId: string,
    stepId: string,
    instanceIds: string[],
    jobId = randomUUID(),
    delay = 0,
  ): JobToCreate {
    return {
      name: flowName,
      data: { instanceIds, stepId, flowId },
      opts: { jobId, delay },
    }
  }

  /**
   * Cria jobs de acordo com o mapa de instancias a serem agendadas
   */
  createJobsFromMap(flowName: string, flowId: string, nextJobs: InstancesToScheduleMap) {
    const jobsToCreate: JobToCreate[] = []

    for (const [schedule, scheduledInstances] of nextJobs) {
      const delay = Math.max(
        0,
        typeof schedule === 'number'
          ? schedule * CMConstants.Time.MillisInHour
          : schedule.getTime() - Date.now(),
      )

      for (const [stepId, instanceIds] of scheduledInstances) {
        for (const chunk of toChunks(instanceIds, this.config.CLICKMAX_FLOWS_INSTANCES_PER_STEP)) {
          jobsToCreate.push(
            this.createJobForInstances(flowName, flowId, stepId, chunk, randomUUID(), delay),
          )
        }
      }
    }

    return jobsToCreate.flat(1)
  }

  /**
   * Adiciona múltiplos jobs na fila de execução
   */
  async enqueueJobs(jobs: JobToCreate | JobToCreate[]) {
    if (!Array.isArray(jobs)) {
      await this.instanceQueue.add(jobs.name, jobs.data, jobs.opts)
    } else {
      await this.instanceQueue.addBulk(jobs)
    }
  }

  /**
   * Remove todos os jobs de um Flow, retorna um async generator com os instanceIds removidos
   */
  async *removeJobs(flowId: string) {
    // Todos os jobs que não estão em FinishedStatus
    const jobs = await this.instanceQueue.getJobs(CANCELLABLE_JOB_TYPES, undefined, undefined, true)

    for (const job of jobs) {
      if (job.data.flowId !== flowId) {
        continue
      }

      try {
        await job.remove({ removeChildren: true })
      } catch (error: any) {
        // Provavelmente o job entrou em execução entre a query e a remoção
        error.jobId = job.id
        error.flowId = flowId
        error.state = await job.getState()
        this.#logger.warn(error, 'Failed to remove job, skipping')
        continue
      }

      yield job.data.instanceIds
    }
  }

  async getJobById(uuid: string) {
    return await this.instanceQueue.getJob(uuid)
  }

  async getJobs() {
    return await this.instanceQueue.getJobs()
  }

  /**
   * Finaliza a conexão com o Redis e a fila de execução
   */
  async [Symbol.asyncDispose]() {
    await this.instanceQueue.close()
  }

  /**
   * @internal Método que limpa todos os jobs da fila de execução
   */
  async obliterate() {
    await this.instanceQueue.obliterate({ force: true })
  }
}
