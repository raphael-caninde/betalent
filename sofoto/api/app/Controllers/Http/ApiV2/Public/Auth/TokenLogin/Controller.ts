import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Client from 'App/Models/Client'
import TokenService from 'App/Services/Token/Token'
import { WhatsAppAuthValidator } from 'App/Validators/ApiV2/Public/Auth/Validator'

export default class WhatsAppAuthController {
  public async store({ request, response, auth }: HttpContextContract) {
    const { email, token } = await request.validate(WhatsAppAuthValidator)

    const client = await Client.findBy('email', email)

    if (!client) {
      return response.notFound({
        message: 'Client not found',
      })
    }

    const isValidToken = await TokenService.verifyToken(client.id, token)

    if (!isValidToken) {
      return response.badRequest({
        message: 'Invalid or expired token',
      })
    }

    const authToken = await auth.use('api').generate(client)

    return response.created(authToken)
  }
}
