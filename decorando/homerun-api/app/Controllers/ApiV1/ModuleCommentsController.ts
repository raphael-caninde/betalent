import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import MarkAsRead from 'App/Jobs/MarkAsRead/MarkAsRead'
import ModuleComment from 'App/Models/ModuleComment'
import {
  ModuleCommentAnswerValidator,
  ModuleCommentPaginateValidator,
} from 'App/Validators/moduleComments/ModuleCommentValidator'

export default class ModuleCommentsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit } = await request.validate(ModuleCommentPaginateValidator)

    const moduleComments = await ModuleComment.query()
      .preload('client')
      .preload('content', (query) => {
        query.preload('module')
      })
      .orderBy('created_at', 'desc')
      .paginate(page, limit)
    Bull.add(new MarkAsRead().key, { type: 'ModuleComment' })
    return response.ok(moduleComments)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const moduleComment = await ModuleComment.query()
      .preload('client')
      .preload('content')
      .where('id', id)
      .firstOrNotFound()

    return response.ok(moduleComment)
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { answer, isApproved } = await request.validate(ModuleCommentAnswerValidator)

    const moduleComment = await ModuleComment.query().where('id', id).firstOrNotFound()

    await moduleComment
      .merge({
        response: answer || moduleComment.response,
        isApproved: isApproved !== undefined ? isApproved : moduleComment.isApproved,
      })
      .save()

    return response.ok(moduleComment)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    await ModuleComment.query().where('id', id).delete()

    return response.noContent()
  }
}
