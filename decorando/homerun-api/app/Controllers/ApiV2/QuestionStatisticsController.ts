import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import { DateTime } from 'luxon'

export default class QuestionStatisticsController {
  public async index({ response, request }: HttpContextContract) {
    const questionId = request.param('id')

    const lastDays = DateTime.local().minus({ day: 7 }).toSQLDate()

    const totalQuestionsByDate = await Database.rawQuery(
      `select DATE(t.created_at) as 'date', count(*) as 'total', sum(if(t.is_correct = 1, 1, 0)) as 'correct', \
        (select count(*) from question_responses where :questionId = question_responses.question_id \
        and question_responses.is_correct = 0) as incorrectCount, \
        (select count(*) from question_responses where :questionId = question_responses.question_id \
        and question_responses.is_correct = 1) as correctCount \
      from question_responses as t \
      where t.question_id = :questionId \
      group by DATE(t.created_at) \
      order by DATE(t.created_at) DESC;`,
      {
        questionId,
        lastDays: lastDays!,
      }
    )

    const totalMockQuestionsByDate = await Database.rawQuery(
      `select DATE(t.created_at) as 'date', count(*) as 'total', sum(if(t.client_response = q.is_true, 1, 0)) as 'correct' \
      from mock_responses as t \
      inner join questions as q on q.id = t.question_id \
      where t.question_id = ${questionId} \
      group by DATE(t.created_at) \
      order by DATE(t.created_at) DESC;`,
      {
        questionId,
        lastDays: lastDays!,
      }
    )

    let history: Array<object> = []

    const sumQuestionsAndMockQuestions = (
      item: {
        date: string
        total: number
        correct: number
      },
      index: number
    ) => {
      const dateToFormat = new Date(item.date)

      const day = dateToFormat.getDate()
      const month = dateToFormat.getMonth() + 1
      const year = dateToFormat.getFullYear()
      const date = day + '/' + month + '/' + year

      const findMockQuestionByDate = totalMockQuestionsByDate[0].find(
        (mockQuestion) => mockQuestion.date.toString() === item.date.toString()
      )

      const blankMockQuestion = { total: 0, correct: 0 }
      const mockQuestion = findMockQuestionByDate || blankMockQuestion

      const sumQuestions = item.total + mockQuestion.total
      const sumQuestionsCorrect = item.correct + mockQuestion.correct

      history[index] = { date: date, total: sumQuestions, correct: sumQuestionsCorrect }
    }

    const weekTotalQuestions = totalQuestionsByDate[0].slice(0, 6)

    weekTotalQuestions.forEach(sumQuestionsAndMockQuestions)

    const totalQuestionsIncorrect = totalQuestionsByDate[0][0]?.incorrectCount || 0
    const totalQuestionsCorrect = totalQuestionsByDate[0][0]?.correctCount || 0

    const totalMockIncorrect = totalMockQuestionsByDate[0][0]?.total || 0
    const totalMockCorrect = totalMockQuestionsByDate[0][0]?.correct || 0

    const totalIncorrect = totalQuestionsIncorrect + totalMockIncorrect
    const totalCorrect = totalQuestionsCorrect + totalMockCorrect

    return response.ok({
      statistics: history,
      incorrectCount: totalIncorrect,
      correctCount: totalCorrect,
    })
  }
}
