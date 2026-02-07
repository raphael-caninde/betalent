import { z } from 'zod'
import type { QuestionAnswersDTO } from '~/server/app/core/dto/question-answer'

import { handleError } from '~/server/errors/handleError'

export default defineEventHandler<Promise<{ data: QuestionAnswersDTO }>>(async (event) => {
  await requireAuth(event)
  const { services } = useCoreModule()
  const params = await getValidatedRouterParams(event, z.object({ id: z.string().uuid() }).parse)

  const id = params.id

  try {
    const questionAnswers = await services.serviceOrder.getServiceOrdersQuestionAnswers(id)

    return { data: questionAnswers }
  } catch (err) {
    throw handleError(err)
  }
})
