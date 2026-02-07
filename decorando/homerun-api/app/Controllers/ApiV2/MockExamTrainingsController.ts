import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import MockResponsesTraining from 'App/Models/MockResponsesTraining'
import Client from 'App/Models/Client'
import { MockExamsTrainingAnswersValidator } from 'App/Validators/mocks/MockExamsValidator'
import he from 'he'
import { string } from '@ioc:Adonis/Core/Helpers'
export default class MockExamTrainingsController {
  public async index({ response, request, auth }: HttpContextContract) {
    const { mockId } = request.params()
    const user = auth.user as Client

    const questions = await Question.query()
      .select('id', 'title', 'description', 'is_true')
      .preload('mockExams', (builder) => {
        builder.where('mock_id', mockId)
      })
      .preload('lastTrainingResponse', (builder) => {
        builder
          .where('mock_id', mockId)
          .where('client_id', user.id)
          .orderBy('id', 'desc')
          .as('lastResponse')
      })
      .withCount('clientComments', (builder) => builder.as('commentsCount'))
      .withCount('clientReminders', (builder) =>
        builder.where('client_id', user.id).count('*').as('remindersCount')
      )
      .whereHas('mockExams', (builder) => {
        builder.where('mock_id', mockId)
      })

    return response.ok(questions)
  }

  public async store({ response, request, auth }: HttpContextContract) {
    const { mockId } = request.params()
    const { questionId, answer } = await request.validate(MockExamsTrainingAnswersValidator)
    const user = auth.user as Client

    await MockResponsesTraining.create({
      questionId,
      mockId,
      clientId: user.id,
      clientResponse: answer,
    })

    const questionQuery = await Question.query().where('id', questionId).first()

    const correct: boolean = Boolean(questionQuery?.isTrue) === answer ? true : false

    const questionComment = questionQuery?.explanation

    const answerStrong = questionComment?.split('</strong>')[0]
    const answerString = questionComment?.replace(`${answerStrong}</strong>`, '')

    const commentStrongFormatted = answerString
      ?.replace(/<\/strong>/g, '** ')
      .replace(/<strong>/g, '**')

    const descriptionFormatted = string.excerpt(
      commentStrongFormatted || '',
      commentStrongFormatted?.length || 0
    )

    const commentFormated = he.decode(descriptionFormatted)

    return response.ok({
      questionId: questionId,
      isCorrect: Boolean(correct),
      answerResponse: commentFormated,
      answerHtml: questionQuery?.explanation,
    })
  }
}
