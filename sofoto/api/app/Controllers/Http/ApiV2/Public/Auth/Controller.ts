import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import BadRequestException from 'App/Exceptions/BadRequestException'
import { AuthIndexValidator } from 'App/Validators/ApiV2/Public/Auth/Validator'

export default class Controller {
  public async store({ request, response, auth }: HttpContextContract) {
    const { email, password } = await request.validate(AuthIndexValidator)

    try {
      const token = await auth.use('api').attempt(email, password)

      return response.created(token)
    } catch (error) {
      throw new BadRequestException(error)
    }
  }
}
