import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import Question from 'App/Models/Question'
import QuestionReminder from 'App/Models/QuestionReminder'
import { QuestionRemindersValidator } from 'App/Validators/clients/QuestionValidator'

export default class QuestionReminedersController {
  public async index({ response, request, auth }: HttpContextContract) {
    const questionId = request.param('id')
    const user = auth.user as Client

    const questionReminders = await Question.query()
      .select('id')
      .preload('clientReminders', (reminderQuery) => {
        reminderQuery
          .where('question_reminders.client_id', '=', user.id)
          .orderBy('question_reminders.created_at', 'desc')
      })
      .where('questions.id', questionId)
      .first()

    const remindersList = questionReminders!['clientReminders'].map((reminder) => {
      return {
        id: reminder.$extras.pivot_id,
        message: reminder.$extras.pivot_text,
        date: reminder.$extras.pivot_created_at,
      }
    })
    return response.ok({
      reminders: remindersList,
    })
  }

  public async store({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { questionId, message } = await request.validate(QuestionRemindersValidator)

    const question = await Question.query().where('questions.id', questionId).first()

    question!.related('clientReminders').attach({
      [user.id]: { text: message },
    })

    return response.created({})
  }

  public async destroy({ params, response }: HttpContextContract) {
    const { id } = params

    await QuestionReminder.query().where('id', id).delete()

    return response.noContent()
  }
}
