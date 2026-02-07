import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import { ModuleCommentValidator } from 'App/Validators/moduleComments/ModuleCommentValidator'
import ModuleComment from 'App/Models/ModuleComment'

export default class ModuleCommentsController {
  public async show({ params, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { id } = params
    const comments = await ModuleComment.query()
      .preload('client')
      .where('content_id', id)
      .where('is_approved', true)
      .orderBy('id', 'desc')

    const commentsList = comments.map((comment) => {
      const fromLoggedUser = user.id === comment.client.id ? 1 : 0
      const imageUrl = comment.client.imageUrl
        ? 'https://decorandoaleiseca.app/imagens/Cliente/' + comment.client.imageUrl
        : ''
      return {
        id: comment.id,
        message: comment.text,
        response: comment.response,
        readed: comment.isReaded,
        accepted: comment.isApproved,
        userName: comment.client.name,
        userUrl: imageUrl,
        fromLoggedUser: fromLoggedUser,
        date: comment.createdAt,
      }
    })

    return response.ok({
      comments: commentsList,
    })
  }

  public async store({ request, response, auth }: HttpContextContract) {
    let { contentId, message } = await request.validate(ModuleCommentValidator)
    const user = auth.user as Client

    const moduleComment = await ModuleComment.create({
      contentId: contentId,
      clientId: user.id,
      text: message,
      isReaded: false,
    })

    return response.ok(moduleComment)
  }

  public async destroy({ params, response }: HttpContextContract) {
    const { id } = params

    await ModuleComment.query().where('id', id).delete()

    return response.noContent()
  }
}
