import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Notebook from 'App/Models/Notebook'
import {
  NotebookIndexValidator,
  NotebookStoreValidator,
} from 'App/Validators/notebooks/NotebookValidator'
import Question from 'App/Models/Question'
import Client from 'App/Models/Client'
import { validateAppAccess } from 'App/utils/AppAccessControl'

export default class NotebooksController {
  public async index({ response, request, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { excludeArchived } = await request.validate(NotebookIndexValidator)

    const hasAccess = await validateAppAccess(user, request, response)
    if (!hasAccess) return

    const notebooks = await Notebook.query()
      .select('id', 'name', 'created_at')
      .withCount('questions', (builder) => {
        builder.countDistinct('question_id')
      })
      .if(excludeArchived, (archivedQuery) => archivedQuery.doesntHave('folder'))
      .where('client_id', user.id)

    return response.created({
      notebooks: notebooks,
    })
  }

  public async show({ request, response, auth }: HttpContextContract) {
    // const { page, limit } = await request.validate(NotebookShowValidator)
    const { id } = request.params()
    const user = auth.user as Client

    const questions = await Question.query()
      .select('id', 'title', 'description', 'is_true')
      .preload('responses', (builder) => {
        builder.where('clientId', user.id).orderBy('id', 'desc').limit(1)
      })
      .whereHas('notebooks', (builder) => {
        builder.where('notebook_id', id)
      })

    const notebookName = await Notebook.query().select('name').where('id', id).firstOrFail()

    return response.ok({
      notebook: notebookName,
      questions: questions,
    })
  }

  public async store({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const { name } = await request.validate(NotebookStoreValidator)

    const notebook = await Notebook.create({
      name: name,
      clientId: user.id,
    })

    return response.created({
      id: notebook.id,
      name: notebook.name,
      questions: [],
    })
  }

  public async update({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { id } = request.params()

    const { name } = await request.validate(NotebookStoreValidator)

    const notebook = await Notebook.query().where('id', id).firstOrNotFound()

    await notebook
      .merge({
        name: name,
        clientId: user.id,
      })
      .save()

    return response.ok(notebook)
  }

  public async destroy({ request, response }: HttpContextContract) {
    const notebookId = request.param('id')

    await Notebook.query().where('id', notebookId).delete()

    return response.noContent()
  }
}
