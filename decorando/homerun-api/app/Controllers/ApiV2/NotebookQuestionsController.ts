import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Notebook from 'App/Models/Notebook'
import {
  NotebookQuestionDestroyValidator,
  NotebookQuestionStoreValidator,
} from 'App/Validators/notebooks/NotebookValidator'

export default class NotebookQuestionsController {
  public async store({ request, response, auth }: HttpContextContract) {
    const { notebookId, questionId } = await request.validate(NotebookQuestionStoreValidator)
    const user = auth.user as Client
    const notebook = await Notebook.query()
      .where('id', notebookId)
      .where('client_id', user.id)
      .firstOrNotFound()

    notebook.related('questions').attach([questionId])

    return response.noContent()
  }

  public async destroy({ request, response, auth }: HttpContextContract) {
    const { id } = request.params()
    const user = auth.user as Client
    const { notebookId } = await request.validate(NotebookQuestionDestroyValidator)

    const notebook = await Notebook.query()
      .where('id', notebookId)
      .where('clientId', user.id)
      .firstOrNotFound()

    notebook.related('questions').detach([id])

    return response.noContent()
  }
}
