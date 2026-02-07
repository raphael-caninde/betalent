import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { ModelQueryBuilderContract } from '@ioc:Adonis/Lucid/Orm'
import Client from 'App/Models/Client'
import MockExam from 'App/Models/MockExam'
import MockResolution from 'App/Models/MockResolution'
import Question from 'App/Models/Question'
import { MockResolutionHistoricPaginateValidator } from 'App/Validators/mocks/MockResolutionValidator'
import he from 'he'
import { string } from '@ioc:Adonis/Core/Helpers'

export default class MockExamsHistoricsController {
  public async index({ request, response, auth }: HttpContextContract) {
    const { mockId } = request.params()
    const user = auth.user as Client

    const mockHistorics = await MockResolution.query()
      .preload('mockExam')
      .where('mockId', mockId)
      .where('clientId', user.id)
      .orderBy('mockId')
      .orderBy('id', 'desc')

    return response.ok(mockHistorics)
  }

  public async show({ request, response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { mockId, id } = request.params()
    const { page, limit } = await request.validate(MockResolutionHistoricPaginateValidator)
    const query = (builder: ModelQueryBuilderContract<typeof MockExam, MockExam>) =>
      builder
        .where('mock_exams.id', mockId)
        .whereHas('mockResolution', (builder) => builder.where('mock_resolutions.id', id))

    const mockExamQuery = MockExam.query().preload('category').where(query).firstOrNotFound()

    const mockResolutionQuery = MockResolution.query().where('id', id).firstOrNotFound()

    const mockResolutionGlobalQuery = MockResolution.query()
      .avg('points as points')
      .where('mock_id', mockId)
      .firstOrNotFound()

    const mockResolutionNumberQuery = MockResolution.query()
      .where('mock_id', mockId)
      .where('client_id', user.id)
      .where('id', '<=', id)
      .count('* as total')
      .firstOrNotFound()

    const questionsMockQuery = Question.query()
      .select('id', 'title', 'description', 'explanation', 'is_true')
      .preload('mockResponses', (mockResponsesBuilder) => {
        mockResponsesBuilder.where('resolutionId', id)
      })
      .whereHas('mockExams', query)
      .paginate(page, limit || 50)

    const [mockExam, mockResolution, mockResolutionGlobal, mockResolutionNumber, questionsMock] =
      await Promise.all([
        mockExamQuery,
        mockResolutionQuery,
        mockResolutionGlobalQuery,
        mockResolutionNumberQuery,
        questionsMockQuery,
      ])

    const questions = questionsMock.all().map((question) => {
      const questionComment = question.explanation
      const answerStrong = questionComment.split('</strong>')[0]
      const answerString = questionComment.replace(`${answerStrong}</strong>`, '')
      const commentStrongFormatted = answerString
        .replace(/<\/strong>/g, '** ')
        .replace(/<strong>/g, '**')
      const explanationFormatted = string.excerpt(
        commentStrongFormatted,
        commentStrongFormatted.length
      )

      // const descriptionFormatted = string.excerpt(question.description, question.description.length)
      const commentFormated = he.decode(explanationFormatted)

      const answer = question.mockResponses?.[0]
        ? Boolean(question.isTrue) === Boolean(question.mockResponses[0]?.clientResponse)
          ? true
          : false
        : null

      return {
        id: question.id,
        title: question.title,
        description: question.description,
        answerResponse: commentFormated,
        answerHtml: question.explanation,
        isTrue: question.isTrue,
        isCorrect: answer,
        clientResponse: question.mockResponses?.[0]
          ? question.mockResponses[0].clientResponse
          : null,
      }
    })

    return response.ok({
      meta: questionsMock.getMeta(),
      title: mockExam.name,
      categoryId: mockExam.category.id,
      category: mockExam.category.name,
      resolution: mockResolutionNumber.$extras.total,
      createdAt: mockResolution.createdAt,
      points: mockResolution.points,
      globalPoints: mockResolutionGlobal.points,
      conclusionTime: mockResolution.conclusionTime,
      questions: questions,
    })
  }
}
