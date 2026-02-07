import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import MarkAsRead from 'App/Jobs/MarkAsRead/MarkAsRead'
import ModuleError from 'App/Models/ModuleError'
import {
  ModuleErrorAnswerValidator,
  ModuleErrorPaginateValidator,
} from 'App/Validators/moduleErrors/ModuleErrorValidator'

export default class ModuleErrorsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit } = await request.validate(ModuleErrorPaginateValidator)

    const questionErrors = await ModuleError.query()
      .preload('client')
      .preload('content', (query) => {
        query.preload('module')
      })
      .orderBy('created_at', 'desc')
      .paginate(page, limit)
    Bull.add(new MarkAsRead().key, { type: 'ModuleError' })
    return response.ok(questionErrors)
  }

  public async show({ request, response }: HttpContextContract) {
    const { id } = request.params()

    const moduleError = await ModuleError.query()
      .preload('content')
      .preload('client')
      .where('id', id)
      .firstOrNotFound()

    return response.ok(moduleError)
  }

  public async update({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { answer, isCorrected } = await request.validate(ModuleErrorAnswerValidator)

    const moduleError = await ModuleError.query().where('id', id).firstOrNotFound()

    await moduleError
      .merge({
        response: answer || moduleError.response,
        isCorrected: isCorrected !== undefined ? isCorrected : moduleError.isCorrected,
      })
      .save()

    return response.ok(moduleError)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()

    await ModuleError.query().where('id', id).delete()

    return response.noContent()
  }
}
