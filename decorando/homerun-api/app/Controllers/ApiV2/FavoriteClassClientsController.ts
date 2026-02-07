import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import ClientFavoriteModule from 'App/Models/ClientFavoriteModule'
// import Class from 'App/Models/Class'

// import ClassClient from 'App/Models/ClassClient'
import Module from 'App/Models/Module'
import ClassClientValidator from 'App/Validators/classClients/ClassClientValidator'

export default class FavoriteClassClientsController {
  public async store({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const { moduleId, isFavorite } = await request.validate(ClassClientValidator)

    const clientClassModule = await Module.query()
      .whereHas('classes', (builder) => builder.where('module_id', moduleId))
      .preload('classes', (builder) =>
        builder
          .whereHas('classClient', (builder) => builder.where('client_id', user?.id as string))
          .preload('classClient')
      )
      .firstOrNotFound()

    if (isFavorite) {
      await ClientFavoriteModule.create({
        moduleId: clientClassModule.id,
        clientId: user.id,
      })
    } else {
      await ClientFavoriteModule.query()
        .where('client_id', user.id)
        .where('module_id', moduleId)
        .delete()
    }

    return response.status(200).send({ message: 'is favorite updated' })
  }
}
