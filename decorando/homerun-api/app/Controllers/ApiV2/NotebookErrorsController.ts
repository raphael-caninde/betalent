import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Notebook from 'App/Models/Notebook'
import Question from 'App/Models/Question'

export default class NotebookErrorsController {
  public async index({ request, response, auth }: HttpContextContract) {
    const { notebookId } = request.params()
    // const { page, limit } = await request.validate(NotebookIndexErrosValidator)

    const user = auth.user as Client
    const questions = await Question.query()
      .select('questions.id', 'title', 'description', 'is_true')
      .whereHas('notebooks', (builder) => {
        builder.where('notebook_id', notebookId)
      })
      .whereHas('responses', (builder) => {
        builder.where('clientId', user.id).where('isCurrent', true).where('isCorrect', false)
      })

    const notebook = await Notebook.query().select('name').where('id', notebookId).firstOrFail()

    return response.ok({
      notebook: notebook,
      questions: questions,
    })
  }
}
