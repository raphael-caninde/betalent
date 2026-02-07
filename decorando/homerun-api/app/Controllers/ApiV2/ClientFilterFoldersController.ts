import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import ClientFilterFolder from 'App/Models/ClientFilterFolder'
import { ClientFilterFolderStoreValidator } from 'App/Validators/clientFilterFolders/ClientFilterFolderValidator'

export default class ClientFilterFoldersController {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const clientFilterFolders = await ClientFilterFolder.query()
      .where('clientId', user.id)
      .withCount('clientFilters', (statusQuery) => {
        statusQuery.as('clientFiltersCount')
      })
    return response.ok(clientFilterFolders)
  }

  public async store({ request, auth, response }: HttpContextContract) {
    const user = auth.user as Client
    const { name } = await request.validate(ClientFilterFolderStoreValidator)

    const clientFilterFolder = await ClientFilterFolder.create({ name, clientId: user.id })

    return response.created(clientFilterFolder)
  }

  public async show({ params, response }: HttpContextContract) {
    const { id } = params

    const clientFilterFolder = await ClientFilterFolder.query()
      .preload('clientFilters')
      .where('id', id)
      .firstOrNotFound()

    return response.ok(clientFilterFolder)
  }

  public async update({ params, response, request }: HttpContextContract) {
    const { id } = params
    const { name } = await request.validate(ClientFilterFolderStoreValidator)

    const clientFilterFolder = await ClientFilterFolder.query().where('id', id).firstOrNotFound()

    await clientFilterFolder.merge({ name }).save()

    return response.ok(clientFilterFolder)
  }

  public async destroy({ params, response }: HttpContextContract) {
    const { id } = params

    await ClientFilterFolder.query().where('id', id).delete()

    return response.noContent()
  }
}
