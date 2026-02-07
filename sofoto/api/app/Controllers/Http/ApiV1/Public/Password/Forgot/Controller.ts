import { string } from '@ioc:Adonis/Core/Helpers'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import User from 'App/Models/User'
import {
  IndexValidator,
  StoreValidator,
} from 'App/Validators/ApiV1/Public/Password/Forgot/Validator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { email } = await request.validate(IndexValidator)

    const user = await User.query().where('email', email).first()

    if (!user) {
      return response.noContent()
    }

    await user.related('tokens').create({
      name: 'Forgot Password Token',
      type: 'forgot',
      token: string.generateRandom(40),
      expiresAt: DateTime.now().plus({ hours: 1 }),
    })

    // TODO: send email

    return response.noContent()
  }

  public async store({ request, response, auth }: HttpContextContract) {
    const { token, password } = await request.validate(StoreValidator)

    const user = await User.query()
      .whereHas('tokens', (builder) => builder.where('token', token).where('type', 'forgot'))
      .preload('tokens', (builder) => builder.where('token', token).where('type', 'forgot'))
      .firstOrNotFound()

    await user.merge({ password }).save()

    await user.tokens[0].delete()

    const authToken = await auth.use('admin').generate(user)

    return response.created(authToken)
  }
}
