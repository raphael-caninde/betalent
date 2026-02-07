import { CreateResourceError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { ServiceOrderQuestionAnswerDTO } from '../../core/dto/service-order-question-answer'
import type { ServiceOrderQuestionAnswerRepository } from '../repository/service-order-question-answer-repository'
import { ActionHandlerEnum } from '~/server/types/enums/action-handler.enum'
import type { ServiceOrderConfinedSpaceRepository } from '../repository/service-order-confined-space-repository'
import type { ServiceOrderRepository } from '../repository/service-order-repository'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'

interface HandlerParams {
  serviceOrderId: string
  createdBy: string
}

type HandlerFn = (params: HandlerParams) => Promise<void>

export class ActionHandlerService {
  private handlers: Record<ActionHandlerEnum, HandlerFn>
  constructor(
    private readonly questionAnswerRepository: ServiceOrderQuestionAnswerRepository,
    private readonly serviceOrderRepository: ServiceOrderRepository,
  ) {
    this.handlers = {
      [ActionHandlerEnum.COMPLETED]: this.handleCompleted.bind(this),
      [ActionHandlerEnum.IS_APR]: this.handleIsApr.bind(this),
    }
  }

  async handle(params: {
    data: ServiceOrderQuestionAnswerDTO
    serviceOrderId: string
    createdBy: string
  }): Promise<void> {
    const {
      data: { questionAnswers },
      serviceOrderId,
      createdBy,
    } = params

    try {
      for (const { id, answer } of questionAnswers) {
        const question = await this.questionAnswerRepository.getQuestionBy(id)
        const fn = this.handlers[question.actionHandler as ActionHandlerEnum]
        if (fn && this.toBoolean(answer)) {
          await fn({ serviceOrderId, createdBy })
        }

        if (question.actionHandler === ActionHandlerEnum.COMPLETED && !this.toBoolean(answer)) {
          await this.handleRevalidation({ serviceOrderId, createdBy })
        }
      }
    } catch (err) {
      throw new CreateResourceError(`Error setting actions handler: ${getErrorMessage(err)}`)
    }
  }

  private toBoolean(val: string): boolean {
    return ['true', '1', 'yes'].includes(val.trim().toLowerCase())
  }

  private async handleCompleted({ serviceOrderId, createdBy }: HandlerParams) {
    await this.serviceOrderRepository.completeServiceOrder(serviceOrderId, createdBy)
  }

  private async handleRevalidation({ serviceOrderId, createdBy }: HandlerParams) {
    await this.serviceOrderRepository.setStatusRevalidation(serviceOrderId, createdBy)
  }
  private async handleIsApr({ serviceOrderId, createdBy }: HandlerParams) {
    await this.serviceOrderRepository.updateCriticalLevel({
      id: serviceOrderId,
      criticalLevel: CriticalLevelEnum.NIVEL_3_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST_E_APR,
      changedByUserId: createdBy,
    })
  }
}
