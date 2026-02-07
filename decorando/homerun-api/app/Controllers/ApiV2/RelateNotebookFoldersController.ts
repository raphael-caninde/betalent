import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Notebook from 'App/Models/Notebook'
import {
  NotebookFolderCreateValidator,
  NotebookFolderRelateValidator,
} from 'App/Validators/notebookFolders/NotebookFolderValidator'

export default class RelateNotebookFoldersController {
  public async store({ request, response }: HttpContextContract) {
    const { notebookId, folderId } = await request.validate(NotebookFolderRelateValidator)

    const notebook = await Notebook.query().where('id', notebookId).firstOrNotFound()

    if (notebook.notebookFolderId) {
      return response.badGateway({ error: 'Este caderno já está em uma pasta!' })
    }

    await notebook.merge({ notebookFolderId: folderId }).save()

    return response.ok(notebook)
  }

  public async create({ request, auth, response }: HttpContextContract) {
    const user = auth.user as Client
    const { folderId } = await request.params()
    const { notebookName } = await request.validate(NotebookFolderCreateValidator)

    const notebook = await Notebook.create({
      name: notebookName,
      clientId: user.id,
    })

    const notebookFolder = await notebook.merge({ notebookFolderId: folderId }).save()

    return response.created({
      id: notebook.id,
      name: notebook.name,
      folder: notebookFolder,
    })
  }
}
