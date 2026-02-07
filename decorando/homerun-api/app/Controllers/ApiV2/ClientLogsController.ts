import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import ClientLog from 'App/Models/ClientLog'

export default class ClientLogsController {
  public async index({ auth, response }: HttpContextContract) {
    const user = auth.user as Client

    const logs = await ClientLog.query()
      .where('clientId', user.id)
      .where('clientSideShow', true)
      .limit(10)
      .orderBy('id', 'desc')

    response.ok(logs)
  }
}
