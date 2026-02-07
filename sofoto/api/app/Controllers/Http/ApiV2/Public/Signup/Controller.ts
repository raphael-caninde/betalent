import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Client from 'App/Models/Client'
import { AuthIndexValidator } from 'App/Validators/ApiV2/Public/Signup/Validator'

export default class Controller {
  public async store({ request, response, auth }: HttpContextContract) {
    const { name, email, password, telephone, instagram } = await request.validate(
      AuthIndexValidator
    )

    const client = await Client.create({
      name,
      instagram,
      telephone: telephone.replace(/\D/g, ''),
      email,
      password,
    })

    const token = await auth.use('api').generate(client)

    return response.created(token)
  }
}
