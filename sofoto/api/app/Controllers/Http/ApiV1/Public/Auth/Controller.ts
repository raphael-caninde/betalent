import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import BadRequestException from 'App/Exceptions/BadRequestException'
import User from 'App/Models/User'
import { AuthIndexValidator } from 'App/Validators/ApiV1/Public/Auth/Validator'

export default class Controller {
  public async store({ request, response, auth }: HttpContextContract) {
    const { email, password } = await request.validate(AuthIndexValidator)

    try {
      await User.query().where('email', email).where('is_active', true).firstOrNotFound()

      const token = await auth.use('admin').attempt(email, password)

      return response.created(token)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }
}
