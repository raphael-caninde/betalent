import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Env from '@ioc:Adonis/Core/Env'

export default class ClientImportToken {
  public async handle({ request, response }: HttpContextContract, next: () => Promise<void>) {
    const bearerToken = request.header('API_TOKEN')

    if (!bearerToken) {
      return response.status(401).send({ error: 'Bearer token missing' })
    }

    const expectedToken = Env.get('CLIENT_IMPORT_TOKEN')

    if (bearerToken !== expectedToken) {
      return response.status(401).send({ error: 'Invalid bearer token' })
    }

    await next()
  }
}
