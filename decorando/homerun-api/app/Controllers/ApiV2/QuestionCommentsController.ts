/* eslint-disable camelcase */
import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { string } from '@ioc:Adonis/Core/Helpers'
import he from 'he'
import Question from 'App/Models/Question'
import { QuestionCommentsValidator } from 'App/Validators/clients/QuestionValidator'
import Client from 'App/Models/Client'
import QuestionComment from 'App/Models/QuestionComment'
import { IndexValidator } from 'App/Validators/questionComments/QuestionCommentValidator'

export default class QuestionCommentsController {
  public async index({ response, request, auth }: HttpContextContract) {
    const user = auth.user as Client
    const questionId = request.param('id')
    const { isWeb = false } = await request.validate(IndexValidator)
    const questionComments = await Question.query()
      .select('id')
      .preload('clientComments', (commentQuery) => {
        commentQuery.orderBy('question_comments.created_at', 'desc')
      })
      .where('questions.id', questionId)
      .first()

    const commentsList = questionComments!['clientComments'].map((comments) => {
      const fromLoggedUser = user.id === comments.$extras.pivot_client_id ? 1 : 0
      const comment = comments.$extras.pivot_text
      const commentStrongFormatted = comment.replace(/<\/strong>/g, '**').replace(/<strong>/g, '**')
      const descriptionFormatted = string.excerpt(
        commentStrongFormatted,
        commentStrongFormatted.length
      )
      const commentFormatted = he.decode(descriptionFormatted)
      const imageUrl = comments.imageUrl
        ? 'https://decorandoaleiseca.app/imagens/Cliente/' + comments.imageUrl
        : ''
      return {
        id: comments.$extras.pivot_id,
        message: isWeb ? comments.$extras.pivot_text : commentFormatted,
        readed: comments.$extras.pivot_is_readed,
        accepted: comments.$extras.pivot_is_accepted,
        userName: comments.name,
        userUrl: imageUrl,
        fromLoggedUser: fromLoggedUser,
        date: comments.$extras.pivot_created_at,
      }
    })

    return response.ok({
      comments: commentsList,
    })
  }

  public async create({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const { questionId, message } = await request.validate(QuestionCommentsValidator)

    const question = await Question.query().where('questions.id', questionId).first()

    question!.related('clientComments').attach({
      [user.id]: { text: message, is_readed: false, is_accepted: false },
    })

    return response.created({})
  }

  public async destroy({ params, response }: HttpContextContract) {
    const { id } = params

    await QuestionComment.query().where('id', id).delete()

    return response.noContent()
  }
}
