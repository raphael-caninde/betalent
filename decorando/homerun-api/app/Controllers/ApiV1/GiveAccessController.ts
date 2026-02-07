import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Env from '@ioc:Adonis/Core/Env'
import { ClientIdParamValidator } from 'App/Validators/ParamsValidator'

export default class GiveAccessController {
  public async store({ request, response }: HttpContextContract) {
    const {
      params: { clientId },
    } = await request.validate(ClientIdParamValidator)

    const client = await Client.query().where('id', clientId).firstOrNotFound()

    await client.merge({ password: Env.get('MIGRATED_CLIENT_PASSWORD'), migrated: true }).save()

    return response.noContent()
  }
}
