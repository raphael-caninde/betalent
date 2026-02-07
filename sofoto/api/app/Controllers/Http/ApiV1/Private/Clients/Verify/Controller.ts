import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Client from 'App/Models/Client'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Client/Verify/Validator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { email } = await request.validate(IndexValidator)

    const client = await Client.query().where('email', email).first()

    const { name, telephone } = client || { name: null, telephone: null }

    return response.ok({ name, telephone })
  }
}
