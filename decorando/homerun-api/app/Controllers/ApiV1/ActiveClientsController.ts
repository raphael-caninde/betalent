import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import ClientLogin from 'App/Models/ClientLogin'
import { ClientPaginateValidator } from 'App/Validators/clients/ClientValidator'

export default class ActiveClientsController {
  public async index({ request, response }: HttpContextContract) {
    const { page, limit, search } = await request.validate(ClientPaginateValidator)

    const clients = await ClientLogin.query()
      .preload('client')
      .if(search, (builder) =>
        builder.whereHas('client', (builderClient) =>
          builderClient.whereILike('name', `%${search}%`)
        )
      )
      .orderBy('createdAt', 'desc')
      .paginate(page, limit)

    return response.ok(clients)
  }
}
