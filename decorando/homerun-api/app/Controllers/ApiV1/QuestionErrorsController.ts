import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import MarkAsRead from 'App/Jobs/MarkAsRead/MarkAsRead'
import QuestionError from 'App/Models/QuestionError'
import { QuestionErrorAnswerValidator } from 'App/Validators/questionComments/QuestionCommentValidator'
import { QuestionErrorPaginateValidator } from 'App/Validators/questionErrors/QuestionErrorValidator'

export default class QuestionErrorsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit } = await request.validate(QuestionErrorPaginateValidator)

    const questionErrors = await QuestionError.query()
      .preload('client')
      .preload('question', (query) => {
        query.select('title')
      })
      .orderBy('created_at', 'desc')
      .paginate(page, limit)

    Bull.add(new MarkAsRead().key, { type: 'QuestionError' })
    return response.ok(questionErrors)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const error = await QuestionError.query()
      .preload('client')
      .preload('question')
      .where('id', id)
      .firstOrNotFound()

    return response.ok(error)
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { answer, isCorrected } = await request.validate(QuestionErrorAnswerValidator)

    const questionError = await QuestionError.query().where('id', id).firstOrNotFound()

    await questionError
      .merge({
        answer: answer || questionError.answer,
        isCorrected: isCorrected !== undefined ? isCorrected : questionError.isCorrected,
      })
      .save()

    return response.ok(questionError)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    await QuestionError.query().where('id', id).delete()

    return response.noContent()
  }
}
