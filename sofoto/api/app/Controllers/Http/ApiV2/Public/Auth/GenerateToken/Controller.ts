import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'

import WhatsAppTokenJob from 'App/Jobs/WhatsAppToken/WhatsAppToken'
import Client from 'App/Models/Client'
import TokenService from 'App/Services/Token/Token'
import { WhatsAppTokenValidator } from 'App/Validators/ApiV2/Public/Auth/Validator'

export default class WhatsAppTokenController {
  public async store({ request, response }: HttpContextContract) {
    const { email } = await request.validate(WhatsAppTokenValidator)

    const client = await Client.findBy('email', email)

    if (!client) {
      return response.notFound({
        message: 'Client not found',
      })
    }

    const token = await TokenService.generateToken(client.id)

    await Bull.add(new WhatsAppTokenJob().key, {
      clientId: client.id,
      token,
    })

    return response.ok({
      message: 'Token sent',
    })
  }
}
