import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Env from '@ioc:Adonis/Core/Env'

export default class HotmartWebhook {
  public async handle({ request, response }: HttpContextContract, next: () => Promise<void>) {
    const signature = request.header('x-hotmart-hottok')

    if (signature !== Env.get('HOTMART_WEBHOOK_HOTTOK')) {
      return response.status(403).send({ message: 'Forbidden' })
    }

    await next()
  }
}
