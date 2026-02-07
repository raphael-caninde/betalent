import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { HermesKyselyDb } from '@clickmax/models/hermes'
import { DelayedError } from 'bullmq'
import type { HermesEventDispatcher } from '../events/dispatcher.js'
import type { ConfigurationSchema } from '../util/configuration.js'
import { roundToTwo } from '../util/math.js'
import type { HermesLogger } from '../util/types.js'
import type { MessageJob } from './models.js'

/**
 * Contexto de execução de um processor
 */
export class ProcessorContext {
  constructor(
    readonly hermesDb: HermesKyselyDb,
    readonly crmDb: CrmKyselyDb,
    readonly log: HermesLogger,
    readonly dispatcher: HermesEventDispatcher,
    readonly config: ConfigurationSchema,
    private readonly job: MessageJob,
    private readonly token?: string,
  ) {}

  /**
   * **Use um numero de 0 a 1 para representar a porcentagem**
   *
   * Aumenta o progresso do job em X%
   */
  async updateProgress(percentage: number | ((old: number) => number)) {
    if (typeof percentage === 'function') {
      percentage = percentage(this.getProgress())
    }

    // limita entre 0 e 100,  arredonda para duas casas decimais e
    // transforma a porcentagem de um valor entre 0 e 1
    percentage = Math.max(0, Math.min(100, roundToTwo(percentage * 100)))

    if (percentage - Number(this.job.progress) >= 1) {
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
        `Job delayed at ${new Date().toLocaleTimeString('UTC')} to ${seconds.toLocaleTimeString('UTC')} `,
      )
    } else {
      await this.job.moveToDelayed(Date.now() + seconds * 1000, this.token)
      await this.job.log(`Job delayed at ${new Date().toLocaleTimeString('UTC')} for ${seconds}s`)
    }

    throw new DelayedError()
  }

  /**
   * **Usa um numero de 0 a 1 para representar a porcentagem**
   *
   * Retorna o progresso do job atual
   */
  getProgress() {
    return Number(this.job.progress) / 100
  }
}
