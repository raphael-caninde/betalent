import { z } from 'zod/v4'
import type { ServiceOrderQuestionAnswerDTO } from '~/server/app/core/dto/service-order-question-answer'
import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<{ body: ServiceOrderQuestionAnswerDTO }, Promise<{ message: string }>>(
  async (event) => {
    const { services } = useCoreModule()
    const { id } = await getValidatedRouterParams(event, z.object({ id: z.uuid() }).parse)

    try {
      await requireAuth(event)

      const serviceOrder = await services.serviceOrder.getById(id)

      await services.serviceOrderQuestionAnswer.duplicateBaixa({
        serviceOrderId: serviceOrder.id,
        serviceType: serviceOrder.serviceType,
      })

      return { statusCode: 200, message: 'successfully.' }
    } catch (err) {
      throw handleError(err)
    }
  },
)
