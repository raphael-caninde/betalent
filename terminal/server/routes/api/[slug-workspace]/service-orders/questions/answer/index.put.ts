import type { ServiceOrderQuestionAnswerDTO } from '~/server/app/core/dto/service-order-question-answer'
import { handleError } from '~/server/errors/handleError'
import { updateServiceOrderQuestionAnswerSchema } from '~/utils/schemas/service-order-question-answer-chema'

export default defineEventHandler<{ body: ServiceOrderQuestionAnswerDTO }, Promise<{ message: string }>>(
  async (event) => {
    const { services } = useCoreModule()
    const body = await readValidatedBody(event, updateServiceOrderQuestionAnswerSchema.parse)

    try {
      await requireAuth(event)
      console.log('Updating answer with:', body)
      
      await services.serviceOrderQuestionAnswer.getById(body.id)

      await services.serviceOrderQuestionAnswer.update(body.id, body)

      return { statusCode: 200, message: 'Resposta atualizada com sucesso.' }
    } catch (err) {
      throw handleError(err)
    }
  },
)
