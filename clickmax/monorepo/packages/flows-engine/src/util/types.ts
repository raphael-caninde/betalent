import type { ConditionalStepSchema, FlowsMode, StepSchema } from '@clickmax/flows-elements'
import { createHermesApi } from '@clickmax/hermes-sdk'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import Axios from 'axios'
import type { BulkJobOptions } from 'bullmq'
import type { BaseLogger, Bindings, ChildLoggerOptions } from 'pino'
import urlJoin from 'url-join'
import type { FlowsDispatcher } from '../core/events.js'
import { type ConfigurationSchema, RESUME_URL_PATH } from './configuration.js'
import type { FlowInstanceParamsSchema } from './schemas.js'

export class ProcessorContext {
  readonly hermesApi: ReturnType<typeof createHermesApi>

  constructor(
    readonly log: EngineLogger,
    readonly flowsDb: FlowsKyselyDb,
    readonly crmDb: CrmKyselyDb,
    readonly config: ConfigurationSchema,
    readonly dispatcher: FlowsDispatcher | null,
  ) {
    this.hermesApi = createHermesApi(
      Axios.create({
        baseURL: this.config.CLICKMAX_HERMES_API_BASE_URL,
        validateStatus(s) {
          return s === 200
        },
      }),
    )
  }

  /**
   * Cria o url para ser chamado para resumir uma instância via API externa
   */
  readonly createResumeUrl = (instanceId: string, nextTargetKey?: string) => {
    if (nextTargetKey) {
      nextTargetKey = `?nextTargetKey=${encodeURIComponent(nextTargetKey)}`
    }

    return urlJoin(
      this.config.CLICKMAX_FLOWS_API_BASE_URL,
      RESUME_URL_PATH,
      instanceId,
      nextTargetKey ?? '',
    )
  }
}

export type StepResult<S extends StepSchema = StepSchema> = {
  /**
   * Um processador de step retorna um {@link StepResult} para cada instância
   * de step que ele processa, este é o id da instância de step que foi processada.
   */
  instanceId: string

  /**
   * - A chave do target para steps com múltiplos targets que deve seguir.
   * - `continue` para steps que tenham um target string
   * - 'halt' para quando temos que parar a execução antes de seguir para o próximo step
   */
  next: 'halt' | (string | undefined extends S['target'] ? 'continue' : keyof S['target'] & {})

  /**
   * Caso o próximo job precisa ser executado em um determinado tempo, e não imediatamente.
   *
   * Data ou numero em horas para agendar o próximo job.
   */
  schedule?: Date | number

  /**
   * Algum possível estado que temos que fazer o merge com o estado atual da
   * instancia antes da proxima step ser executada
   */
  stateToMerge?: Partial<KyselyTypes.FlowsInstanceState>
}

/**
 * Cada step handler deve retornar um {@link StepHandlerResult} que é um async generator de {@link StepResult}
 */
export type StepHandlerResult<S extends StepSchema = StepSchema> = AsyncGenerator<
  StepResult<S>,
  void,
  void
>

/**
 * Generator usado para processar condições
 */
export type ConditionalGenerator = AsyncGenerator<
  Pick<StepResult<ConditionalStepSchema>, 'instanceId' | 'next'>,
  void,
  void
>

/**
 * Only asserts types at compile time.
 */
export function assertType<
  X,
  Y,
  R = (<T>() => T extends X ? 1 : 2) extends <T>() => T extends Y ? 1 : 2 ? true : false,
>(_: R extends true ? true : 'Type mismatch') {}

/**
 * Cria múltiplos jobs de acordo com o mapa de instancias a serem agendadas
 */
export type JobToCreate = { name: string; data: FlowInstanceParamsSchema; opts: BulkJobOptions }

/**
 * Logger do engine com suporte para child bindings
 */
export interface EngineLogger extends BaseLogger {
  child(bindings: Bindings, options?: ChildLoggerOptions): EngineLogger
}

/**
 * Data required to activate a flow
 */
export type ActivateFlow = {
  name: string
  mode: FlowsMode
  modeMeta: KyselyTypes.FlowsModeMeta | null
  id: string
  ownerId: string
  startStep: StepSchema
}
