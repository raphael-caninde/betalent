import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import QuestionResponse from 'App/Models/QuestionResponse'
import { NotebookIdParamValidator, QuestionIdParamValidator } from 'App/Validators/ParamsValidator'

export default class NotebookQuestionHistoricsController {
  public async index({ request, response }: HttpContextContract) {
    const {
      params: { questionId },
    } = await request.validate(QuestionIdParamValidator)
    const {
      params: { notebookId },
    } = await request.validate(NotebookIdParamValidator)

    const questionHistoric = await QuestionResponse.query()
      .where('questionId', questionId)
      .whereHas('question', (builder) => {
        builder.whereHas('notebooks', (builder) => {
          builder.where('notebook_id', notebookId)
        })
      })
      .orderBy('id', 'desc')

    const question = await Question.query().where('id', questionId).firstOrNotFound()

    return response.ok({
      questionHistoric: questionHistoric.map((questionH) => ({
        ...questionH.$attributes,
        isCorrect: questionH.clientResponse === question.isTrue,
      })),
    })
  }
}
