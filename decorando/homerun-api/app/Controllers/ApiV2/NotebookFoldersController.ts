import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import NotebookFolder from 'App/Models/NotebookFolder'
import { NotebookFolderStoreValidator } from 'App/Validators/notebookFolders/NotebookFolderValidator'

export default class NotebookFoldersController {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const notebookFolders = await NotebookFolder.query()
      .where('clientId', user.id)
      .withCount('notebooks', (statusQuery) => {
        statusQuery.as('notebooksCount')
      })
    return response.ok(notebookFolders)
  }

  public async store({ request, auth, response }: HttpContextContract) {
    const user = auth.user as Client
    const { name } = await request.validate(NotebookFolderStoreValidator)

    const notebookFolder = await NotebookFolder.create({ name, clientId: user.id })

    return response.created(notebookFolder)
  }

  public async show({ params, response }: HttpContextContract) {
    const { id } = params

    const notebookFolder = await NotebookFolder.query()
      .preload('notebooks', (nbQuery) =>
        nbQuery.withCount('questions', (statusQuery) => {
          statusQuery.as('questions_count')
        })
      )
      .where('id', id)
      .firstOrNotFound()

    return response.ok(notebookFolder)
  }

  public async update({ params, response, request }: HttpContextContract) {
    const { id } = params
    const { name } = await request.validate(NotebookFolderStoreValidator)

    const notebookFolder = await NotebookFolder.query().where('id', id).firstOrNotFound()

    await notebookFolder.merge({ name }).save()

    return response.ok(notebookFolder)
  }

  public async destroy({ params, response }: HttpContextContract) {
    const { id } = params

    await NotebookFolder.query().where('id', id).delete()

    return response.noContent()
  }
}
