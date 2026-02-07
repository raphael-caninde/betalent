import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { ModuleErrorValidator } from 'App/Validators/moduleErrors/ModuleErrorValidator'
import ModuleError from 'App/Models/ModuleError'
import Client from 'App/Models/Client'

export default class ModuleErrorsController {
  public async store({ request, response, auth }: HttpContextContract) {
    let { contentId, message } = await request.validate(ModuleErrorValidator)
    const user = auth.user as Client

    const moduleError = await ModuleError.create({
      contentId: contentId,
      clientId: user.id,
      text: message,
      isReaded: false,
    })

    return response.ok(moduleError)
  }
}
