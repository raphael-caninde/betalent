import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import ModuleComment from 'App/Models/ModuleComment'
import ModuleError from 'App/Models/ModuleError'
import QuestionComment from 'App/Models/QuestionComment'
import QuestionError from 'App/Models/QuestionError'

export default class UnreadedMessagesController {
  public async index({ response }: HttpContextContract) {
    const totalModuleComments = await ModuleComment.query()
      .where('isReaded', false)
      .count('* as total')

    const totalQuestionErrors = await QuestionError.query()
      .where('isReaded', false)
      .count('* as total')

    const totalModuleErrors = await ModuleError.query().where('isReaded', false).count('*', 'total')

    const totalQuestionComments = await QuestionComment.query()
      .where('isReaded', false)
      .count('* as total')

    return response.ok({
      totalModuleComments: totalModuleComments[0].$extras.total,
      totalQuestionErrors: totalQuestionErrors[0].$extras.total,
      totalModuleErrors: totalModuleErrors[0].$extras.total,
      totalQuestionComments: totalQuestionComments[0].$extras.total,
    })
  }
}
