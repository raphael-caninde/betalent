import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Question from 'App/Models/Question'
import QuestionResponse from 'App/Models/QuestionResponse'

export default class QuestionHistoricsController {
  public async index({ response, request, auth }: HttpContextContract) {
    const questionId = request.param('id')
    const user = auth.user as Client

    const questionHistQuery = await QuestionResponse.query()
      .select('id', 'created_at', 'client_response', 'is_current')
      .where('client_id', user.id)
      .where('question_id', questionId)
    const question = await Question.query().where('id', questionId).firstOrNotFound()
    const questionHistList = questionHistQuery.map((answers) => ({
      ...answers.serialize(),
      isCorrect: answers.clientResponse === question.isTrue,
    }))

    return response.ok({
      questions: questionHistList,
    })
  }
}
