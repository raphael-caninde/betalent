import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import QuestionResponse from 'App/Models/QuestionResponse'

export default class QuestionsLastWeekController {
  public async index({ response, auth }: HttpContextContract) {
    const user = auth.user as Client

    const todayTimestamp = new Date()
    const weekDays: Date[] = []
    const weekDaysFormated: string[] = []
    const countQuestions: { date: any; value: number }[] = []
    for (let i = 0; i < 7; i++) {
      weekDays[i] = new Date()
      weekDays[i].setDate(todayTimestamp.getDate() - i)
      weekDaysFormated[i] = weekDays[i].toISOString().split('T')[0]

      const startDay = new Date(weekDaysFormated[i])
      const endOfDay = new Date(weekDaysFormated[i])

      startDay.setHours(0, 0, 0, 0)
      endOfDay.setHours(23, 59, 59, 999)

      const daysQuestionQuery = await QuestionResponse.query()
        .where('question_responses.client_id', user.id)
        // .where('question_response.resposta_atual', 1)
        .whereBetween('question_responses.created_at', [startDay, endOfDay])
        .count('* as responses')
        .first()

      countQuestions[i] = { date: weekDaysFormated[i], value: daysQuestionQuery?.$extras.responses }
    }
    return response.ok({
      questions: countQuestions,
    })
  }
}
