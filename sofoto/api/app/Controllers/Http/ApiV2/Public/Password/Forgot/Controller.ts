import { string } from '@ioc:Adonis/Core/Helpers'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import { DateTime } from 'luxon'

import ForgotPasswordEmail from 'App/Jobs/ForgotPasswordEmail/ForgotPasswordEmail'
import Client from 'App/Models/Client'
import {
  IndexValidator,
  StoreValidator,
} from 'App/Validators/ApiV2/Public/Password/Forgot/Validator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { email } = await request.validate(IndexValidator)

    const client = await Client.query().where('email', email).first()

    if (!client) {
      return response.noContent()
    }
    const token = string.generateRandom(40)

    await client.related('tokens').create({
      name: 'Forgot Password Token',
      type: 'forgot',
      token,
      expiresAt: DateTime.now().plus({ hours: 1 }),
    })

    Bull.add(new ForgotPasswordEmail().key, { email, token })

    return response.noContent()
  }

  public async store({ request, response, auth }: HttpContextContract) {
    const { token, password } = await request.validate(StoreValidator)

    const client = await Client.query()
      .whereHas('tokens', (builder) => builder.where('token', token).where('type', 'forgot'))
      .preload('tokens', (builder) => builder.where('token', token).where('type', 'forgot'))
      .firstOrNotFound()

    await client.merge({ password }).save()

    await client.tokens[0].delete()

    const authToken = await auth.use('api').generate(client)

    return response.created(authToken)
  }
}
