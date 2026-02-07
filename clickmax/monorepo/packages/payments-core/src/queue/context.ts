import type { AffiliatesDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { DelayedError } from 'bullmq'
import type { FastifyInstance } from 'fastify'
import type { Redis } from 'ioredis'
import type { Kysely } from 'kysely'
import type { PaymentsEventDispatcher } from '../events/dispatcher.js'
import type { CoreServices } from '../services.js'
import type { ConfigurationSchema } from '../util/configuration.js'
import { roundToTwo } from '../util/math.js'
import type { PaymentsLogger } from '../util/types.js'
import type { PaymentsJob } from './models.js'

/**
 * Contexto de execução de um processor
 */
export class ProcessorContext {
  constructor(
    readonly db: ClickmaxKyselyDb,
    readonly paymentsDb: PaymentsKyselyDb,
    readonly productsDb: ProductsKyselyDb,
    readonly crmDb: CrmKyselyDb,
    readonly apiDb: ApiKyselyDb,
    readonly log: PaymentsLogger,
    readonly dispatcher: PaymentsEventDispatcher,
    readonly config: ConfigurationSchema,
    readonly paymentsServices: CoreServices,
    readonly redis: Redis,
    readonly queues: FastifyInstance['queues'],
    readonly affiliatesDb: Kysely<AffiliatesDb> | null,
    private readonly job: PaymentsJob,
    private readonly token?: string,
  ) {}

  /**
   * **Use um numero de 0 a 1 para representar a porcentagem**
   *
   * Aumenta o progresso do job em X%
   */
  async updateProgress(percentage: number | ((old: number) => number)) {
    let calculatedPercentage = percentage
    if (typeof percentage === 'function') {
      calculatedPercentage = percentage(this.getProgress())
    }

    // limita entre 0 e 100,  arredonda para duas casas decimais e
    // transforma a porcentagem de um valor entre 0 e 1
    calculatedPercentage = Math.max(
      0,
      Math.min(100, roundToTwo((calculatedPercentage as number) * 100)),
    )

    if (calculatedPercentage - Number(this.job.progress) >= 1) {
      await this.job.updateProgress(percentage)
    }
  }

  /**
   * Lança um erro para cancelar o job atual e reagenda o para Xs no futuro
   */
  async rescheduleJob(seconds: number | Date): Promise<never> {
    if (seconds instanceof Date) {
      await this.job.moveToDelayed(seconds.getTime(), this.token)
      await this.job.log(
        `Job delayed at ${new Date().toLocaleTimeString('UTC')} to ${seconds.toLocaleTimeString(
          'UTC',
        )} `,
      )
    } else {
      await this.job.moveToDelayed(Date.now() + seconds * 1000, this.token)
      await this.job.log(`Job delayed at ${new Date().toLocaleTimeString('UTC')} for ${seconds}s`)
    }

    throw new DelayedError()
  }

  /**
   * **Usa um número de 0 a 1 para representar a porcentagem**
   *
   * Retorna o progresso do job atual
   */
  getProgress() {
    return Number(this.job.progress) / 100
  }
}
