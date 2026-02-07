import { CreateResourceError, NotFoundError } from '~/server/errors'
import { getErrorMessage } from '~/server/errors/get-error-message'
import type { ServiceOrderQuestionAnswerDTO } from '../../core/dto/service-order-question-answer'
import type { ServiceOrderQuestionAnswerRepository } from '../repository/service-order-question-answer-repository'
import { UpdateServiceOrderQuestionAnswer } from '../../core/models/service-order-question-answer-model'

export class ServiceOrderQuestionAnswerService {
  constructor(private readonly repository: ServiceOrderQuestionAnswerRepository) {}

  async getById(id: string) {
    const serviceOrder = await this.repository.getById(id)

    if (!serviceOrder) {
      throw new NotFoundError(`questionAnswers not found: ${id}`)
    }
    return serviceOrder
  }

  async questionAnswer(answerBy: string, data: ServiceOrderQuestionAnswerDTO) {
    const { serviceOrderId } = data

    try {
      await Promise.all(
        data.questionAnswers.map(async (item) => {
          if (item.isAdd) {
            await this.repository.copyAndCreate({
              data: {
                answerBy,
                answer: item.answer === null ? null : String(item.answer),
                metadata: item.metadata ? JSON.stringify(item.metadata) : null,
                signatureId: item.signatureId ? item.signatureId : null,
              },
              changedByUserId: answerBy,
              serviceOrderId,
              id: item.id,
            })
            return
          }
          await this.repository.questionAnswer({
            data: {
              answerBy,
              answer: item.answer === null ? null : String(item.answer),
              metadata: item.metadata ? JSON.stringify(item.metadata) : null,
              signatureId: item.signatureId ? item.signatureId : null,
            },
            changedByUserId: answerBy,
            serviceOrderId,
            id: item.id,
          })
        }),
      )
    } catch (error) {
      throw new CreateResourceError(`Failed to answer question: ${getErrorMessage(error)}`)
    }
  }

  async duplicateBaixa({ serviceOrderId, serviceType }: { serviceOrderId: string; serviceType: string }) {
    try {
      await this.repository.duplicateBaixa({ serviceOrderId, serviceType })
    } catch (error) {
      throw new CreateResourceError(`Failed to duplicate section: ${getErrorMessage(error)}`)
    }
  }

  async update(id: string, data: UpdateServiceOrderQuestionAnswer) {
    try {
      
      await this.repository.update(id, data)
      
    } catch (error) {
      throw new CreateResourceError(`Failed to update question answer: ${getErrorMessage(error)}`)
    }
  }
}
