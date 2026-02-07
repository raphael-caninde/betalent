import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import MarkAsRead from 'App/Jobs/MarkAsRead/MarkAsRead'
import QuestionComment from 'App/Models/QuestionComment'
import { QuestionCommentPaginateValidator } from 'App/Validators/questionComments/QuestionCommentValidator'
import { QuestionErrorAnswerValidator } from 'App/Validators/questionErrors/QuestionErrorValidator'

export default class QuestionCommentsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit } = await request.validate(QuestionCommentPaginateValidator)

    const comments = await QuestionComment.query()
      .preload('client')
      .preload('question', (query) => {
        query.select('title')
      })
      .orderBy('created_at', 'desc')
      .paginate(page, limit)
    Bull.add(new MarkAsRead().key, { type: 'QuestionComment' })
    return response.ok(comments)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const questionComment = await QuestionComment.query()
      .preload('client')
      .preload('question')
      .where('id', id)
      .firstOrNotFound()

    return response.ok(questionComment)
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { isAccepted } = await request.validate(QuestionErrorAnswerValidator)

    const questionComment = await QuestionComment.query().where('id', id).firstOrNotFound()

    await questionComment
      .merge({
        isAccepted: isAccepted !== undefined ? isAccepted : questionComment.isAccepted,
      })
      .save()

    return response.ok(questionComment)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    await QuestionComment.query().where('id', id).delete()

    return response.noContent()
  }
}
