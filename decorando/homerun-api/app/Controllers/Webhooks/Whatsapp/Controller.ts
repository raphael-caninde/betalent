import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Bull from '@ioc:Rocketseat/Bull'
import WhatsappBusinessJob from 'App/Jobs/Whatsapp/WhatsappBusinessJob'
export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const data = request.all()
    const mode = data['hub.mode']
    const challenge = data['hub.challenge']

    if (mode === 'subscribe') {
      return response.ok(challenge)
    }
    return response.ok('Success')
  }
  public async store({ request, response }: HttpContextContract) {
    const data = request.all()

    Bull.add(new WhatsappBusinessJob().key, {
      webhookData: data,
    })

    return response.ok(data)
  }
}
