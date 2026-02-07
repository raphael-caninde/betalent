import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import ClientFilter from 'App/Models/ClientFilter'
import { ClientFilterFolderRelateValidator } from 'App/Validators/clientFilterFolders/ClientFilterFolderValidator'

export default class RelateClientFilterFoldersController {
  public async store({ request, response }: HttpContextContract) {
    const { clientFilterId, folderId } = await request.validate(ClientFilterFolderRelateValidator)

    const clientFilter = await ClientFilter.query().where('id', clientFilterId).firstOrNotFound()

    const clientFilterFolderRelation = await clientFilter.related('folders').sync([folderId], false)

    return response.ok({ clientFilterFolderRelation })
  }
}
