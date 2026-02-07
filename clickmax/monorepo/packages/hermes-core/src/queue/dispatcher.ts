import { randomUUID } from 'node:crypto'
import { StreamUtils } from '@clickmax/api-utils'
import { CMConstants } from '@clickmax/constants'
import { type CrmKyselyDb, CrmQueries } from '@clickmax/models/crm'
import {
  type HermesKyselyDb,
  type MessageMode,
  type MessagePlatform,
  MessagePlatformKeys,
  type Messages,
} from '@clickmax/models/hermes'
import { httpErrors } from '@fastify/sensible'
import { Queue, Worker } from 'bullmq'
import type { Redis } from 'ioredis'
import type { Selectable } from 'kysely'
import type { ExtraLeadIdsRecordSchema } from '../messages/models.js'
import { type ConfigurationSchema, DEFAULT_JOB_OPTIONS } from '../util/configuration.js'
import type { HermesLogger } from '../util/types.js'
import type {
  MessageQueue,
  ScheduledMessageJob,
  ScheduledMessageQueue,
  ScheduledMessageWorker,
} from './models.js'

export class MessageDispatcher {
  /** Mapa de queue por plataforma */
  readonly queues = {} as Record<MessagePlatform, MessageQueue>

  readonly scheduledQueue: ScheduledMessageQueue
  readonly #scheduledWorker: ScheduledMessageWorker

  readonly #logger: HermesLogger

  constructor(
    private readonly hermesDb: HermesKyselyDb,
    private readonly crmDb: CrmKyselyDb,
    logger: HermesLogger,
    config: ConfigurationSchema,
    connection: Redis,
  ) {
    this.#logger = logger.child({ name: 'Dispatcher' })

    // Cria as queues de plataforma
    for (const platform of MessagePlatformKeys) {
      this.queues[platform] = new Queue(platform, {
        connection,
        prefix: config.CLICKMAX_REDIS_HERMES_NAMESPACE,
        defaultJobOptions: DEFAULT_JOB_OPTIONS,
      })

      this.queues[platform].on('error', (error) => {
        this.#logger.error(error)
      })
    }

    // Cria a queue e worker de agendamento de envio de mensagens
    this.scheduledQueue = new Queue(CMConstants.Queues.hermesScheduler, {
      connection,
      prefix: config.CLICKMAX_REDIS_HERMES_NAMESPACE,
      defaultJobOptions: DEFAULT_JOB_OPTIONS,
    })

    this.#scheduledWorker = new Worker(
      CMConstants.Queues.hermesScheduler,
      this.#handleScheduledMessage.bind(this),
      {
        connection,
        prefix: config.CLICKMAX_REDIS_HERMES_NAMESPACE,
        // Raro ter mais de uma message agendada ao mesmo tempo, porém o serviço de iniciar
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

    this.scheduledQueue.on('error', (error) => {
      this.#logger.error(error)
    })
  }

  /**
   * Envia uma mensagem em uma data determinada com possíveis listas extras ou leads extras
   *
   * @returns true se a mensagem foi enviada imediatamente, false se foi agendada
   */
  async sendMessage(
    message: Selectable<Messages>,
    extraListIds: string[],
    extraLeadIds: ExtraLeadIdsRecordSchema,
  ) {
    // Cancela o schedule atual
    if (message.scheduledJobId) {
      const result = await this.scheduledQueue.remove(message.scheduledJobId)

      if (result !== 1) {
        throw httpErrors.failedDependency('Message already being sent')
      }
    }

    // Mensagem só pode ser enviada depois de 1 minuto do último envio
    if (
      message.service === 'broadcast' &&
      message.lastSentAt &&
      message.lastSentAt?.getTime() > Date.now() - 60 * 1000
    ) {
      throw httpErrors.tooManyRequests('Message was sent too recently')
    }

    if (message.scheduledAt) {
      const jobId = randomUUID()

      // Atualiza o id do job na mensagem
      await this.hermesDb
        .updateTable('Messages')
        .set('scheduledJobId', jobId)
        .where('id', '=', message.id)
        .execute()

      // Coloca na fila para ser enviada posteriormente
      await this.scheduledQueue.add(
        message.mode,
        { messageId: message.id },
        { jobId, delay: Math.max(0, message.scheduledAt.getTime() - Date.now()) },
      )

      this.#logger.info(
        { messageId: message.id, scheduledAt: message.scheduledAt },
        'Scheduled message',
      )

      return false
    }

    this.#logger.info({ messageId: message.id }, 'Enqueueing message')

    await this.#createAndEnqueueMessageGroup(message, extraListIds, extraLeadIds)

    return true
  }

  /**
   * Remove a mensagem da schedule de ser enviada
   */
  async descheduleMessage(message: Pick<Selectable<Messages>, 'scheduledJobId' | 'id'>) {
    if (!message.scheduledJobId) {
      throw httpErrors.preconditionFailed('Message not scheduled')
    }

    const result = await this.scheduledQueue.remove(message.scheduledJobId)

    if (result !== 1) {
      throw httpErrors.failedDependency('Message already being sent')
    }

    // remove o Id para poder ser agendada futuramente
    await this.hermesDb
      .updateTable('Messages')
      .set('scheduledJobId', null)
      .set('scheduledAt', null)
      .where('id', '=', message.id)
      .execute()
  }

  /**
   * Responsável por lidar com a mensagem agendada
   */
  async #handleScheduledMessage(job: ScheduledMessageJob) {
    const message = await this.hermesDb
      .selectFrom('Messages')
      .selectAll()
      .where('id', '=', job.data.messageId)
      .executeTakeFirstOrThrow()

    this.#logger.info({ messageId: message.id }, 'Activating scheduled message')

    await this.#createAndEnqueueMessageGroup(message, [], [])
  }

  /**
   * Cria um grupo de mensagens e as joga na fila
   */
  async #createAndEnqueueMessageGroup(
    message: Selectable<Messages>,
    extraListIds: string[],
    extraLeadIds: ExtraLeadIdsRecordSchema,
  ) {
    const { count, jobId } = await this.hermesDb.transaction().execute(async (trx) => {
      // Atualiza a mensagem para que saibamos que ela foi enviada
      // e para que possamos saber quando foi a última vez que foi enviada
      await this.hermesDb
        .updateTable('Messages')
        .set('lastSentAt', new Date())
        .where('id', '=', message.id)
        .execute()

      // Na hora de enviar uma mensagem, podem ter necessidade de enviar com leads
      // ou listas extras com leads que não existiam/eram conhecidos no momento
      // em que a mensagem foi criada
      let listIds = message.listIds
      let leadIds = message.leadIds

      const isLeadArray = Array.isArray(extraLeadIds)

      if (isLeadArray) {
        leadIds = leadIds.concat(extraLeadIds)
      } else {
        leadIds = leadIds.concat(Object.keys(extraLeadIds))
      }

      if (extraListIds) {
        listIds = listIds.concat(extraListIds)
      }

      const lists = listIds.length
        ? await this.crmDb.selectFrom('Lists').select('filter').where('id', 'in', listIds).execute()
        : []

      let count = 0
      const jobId = randomUUID()

      for await (const ids of StreamUtils.batch(
        StreamUtils.joinUniqueIds(
          leadIds,
          lists.length
            ? CrmQueries.streamLeadIdsInLists(this.crmDb, lists, message.ownerId)
            : undefined,
        ),
        CMConstants.Db.getBatchColumnsInsert(4),
      )) {
        count += ids.length

        // para cada lead, cria uma instancia para cada content
        await trx
          .insertInto('MessageInstances')
          .values(
            ids.map((leadId) => ({
              jobId,
              leadId,
              messageId: message.id,
              ...(!isLeadArray && extraLeadIds[leadId]),
            })),
          )
          .execute()
      }

      if (count === 0) {
        throw httpErrors.preconditionFailed('No leads to send message to')
      }

      return {
        count,
        jobId,
      }
    })

    this.#logger.info({ count, messageId: message.id, jobId }, 'Enqueuing message instances')

    // Adiciona na fila posteriormente
    await this.#enqueueMessageGroup(message.platform, message.mode, message.id, jobId)

    this.#logger.info('Message enqueued')
  }

  /**
   * Adiciona um grupo de mensagens na fila de execução
   */
  async #enqueueMessageGroup(
    platform: MessagePlatform,
    mode: MessageMode,
    messageId: string,
    jobId: string,
  ) {
    await this.queues[platform].add(mode, { messageId }, { jobId })
  }

  /**
   * Finaliza a queue de cada plataforma
   */
  async [Symbol.asyncDispose]() {
    await this.#scheduledWorker.close()
    await this.scheduledQueue.close()

    for (const queue of MessagePlatformKeys) {
      await this.queues[queue].close()
    }
  }

  /**
   * Método que limpa todos os jobs da fila de execução
   *
   * @internal
   */
  async obliterate() {
    await this.scheduledQueue.obliterate({ force: true })

    for (const queue of MessagePlatformKeys) {
      await this.queues[queue].obliterate({ force: true })
    }
  }
}
