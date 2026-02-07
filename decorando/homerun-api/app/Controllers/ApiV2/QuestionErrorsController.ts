/* eslint-disable camelcase */
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Question from 'App/Models/Question'
import { QuestionErrorsValidator } from 'App/Validators/clients/QuestionValidator'

export default class QuestionErrorsController {
  public async store({ response, request, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { questionId, message, appVersion, osVersion, errorType, answerWrong } =
      await request.validate(QuestionErrorsValidator)

    const question = await Question.query().where('questions.id', questionId).firstOrNotFound()

    question.related('clientErrors').attach({
      [user.id]: {
        text: message,
        is_readed: false,
        is_corrected: false,
        type: errorType,
        isWrongExplanation: answerWrong,
        answer: null,
        app_version: appVersion,
        os_version: osVersion,
      },
    })

    return response.created({})
  }
}
