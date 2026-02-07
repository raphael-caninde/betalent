import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { ModelQueryBuilderContract } from '@ioc:Adonis/Lucid/Orm'
import Database from '@ioc:Adonis/Lucid/Database'
import Client from 'App/Models/Client'
import MockExam from 'App/Models/MockExam'
import MockResolution from 'App/Models/MockResolution'
import MockResponses from 'App/Models/MockResponses'
import Question from 'App/Models/Question'
import { hasClientPaidClasses, hasExpired } from 'App/Repositories/Client/ClientRepository'
import {
  MockExamsAnswersValidator,
  MockExamsValidator,
} from 'App/Validators/mocks/MockExamsValidator'

export default class MockExamsController {
  public async index({ response, request, auth }: HttpContextContract) {
    const { categoryId, page, limit } = await request.validate(MockExamsValidator)

    const client = auth.user as Client
    const isWeb = request.header('platform') ? request.header('platform') === 'web' : 'web'

    const hasPaidClasses = await hasClientPaidClasses(client)
    const hasExpiredAccess =
      !hasPaidClasses && client.appFreeAccess ? hasExpired(client.appFreeAccess) : true

    if (hasExpiredAccess && isWeb && !hasPaidClasses) {
      return response.noContent()
    }

    const mocks = MockExam.query().where('category_id', categoryId)

    const isPaginate = page && limit
    const mockList = await (isPaginate ? mocks.paginate(page, limit) : mocks)

    return response.ok(mockList)
  }

  public async show({ response, request, auth }: HttpContextContract) {
    const client = auth.user as Client
    const { id } = request.params()

    const mockExam = await MockExam.query().where('id', id).firstOrNotFound()

    const mockQuestionsQuery = Question.query()
      .select('id', 'title', 'description', 'is_true')
      .whereHas('mockExams', (builder) => {
        builder.where('mock_id', id)
      })
      .withCount('clientComments', (builder) => builder.as('commentsCount'))
      .withCount('clientReminders', (builder) =>
        builder.where('client_id', client.id).count('*').as('remindersCount')
      )

    const questionIds = (await mockQuestionsQuery.select('id')).map((questions) => questions.id)

    if (questionIds.length > 0) {
      const [lastResponsesQuery, mockQuestions] = await Promise.all([
        Database.rawQuery(
          `
          WITH unified_responses AS (
            SELECT
              qr.question_id,
              qr.client_id,
              qr.is_correct,
              qr.created_at AS created_at
            FROM question_responses qr
            WHERE qr.client_id = ?
            
            UNION ALL
            
            SELECT
              mrt.question_id,
              mrt.client_id,
              (mrt.client_response = q.is_true) AS is_correct,
              mrt.created_at
            FROM mock_responses_trainings mrt
            JOIN questions q ON mrt.question_id = q.id
            WHERE mrt.client_id = ?
            
            UNION ALL
            
            SELECT
              mr.question_id,
              mres.client_id,
              (mr.client_response = q.is_true) AS is_correct,
              mr.created_at
            FROM mock_responses mr
            JOIN mock_resolutions mres ON mr.resolution_id = mres.id
            JOIN questions q ON mr.question_id = q.id
            WHERE mres.client_id = ?
          ),
          latest_unified_response AS (
            SELECT *,
              ROW_NUMBER() OVER(PARTITION BY question_id ORDER BY created_at DESC) as rn
            FROM unified_responses
            WHERE client_id = ?
          )
          SELECT 
            question_id,
            NOT is_correct as lastResponseIncorrect
          FROM latest_unified_response
          WHERE rn = 1 AND question_id IN (${questionIds.join(',')})
        `,
          [client.id, client.id, client.id, client.id]
        ),
        mockQuestionsQuery,
      ])

      const lastResponsesMap = new Map()
      lastResponsesQuery[0].forEach((item) => {
        lastResponsesMap.set(item.question_id, item.lastResponseIncorrect)
      })

      const questionsWithLastResponse = mockQuestions.map((question) => {
        const lastResponseIncorrect = lastResponsesMap.has(question.id)
          ? lastResponsesMap.get(question.id)
          : null

        return {
          ...question.toJSON(),
          lastResponseIncorrect,
        }
      })

      return response.ok({
        mockExam,
        mockQuestions: questionsWithLastResponse,
        totalQuestions: questionsWithLastResponse.length,
      })
    }

    const mockQuestions = await mockQuestionsQuery

    // const ratingAvg =
    //   mockExam.category.rating.reduce((sum, rating) => sum + rating.rating, 0) /
    //   mockExam.category.rating.length

    // mockExam['rating'] = ratingAvg

    return response.ok({
      mockExam,
      mockQuestions,
      totalQuestions: mockQuestions.length,
    })
  }

  public async store({ response, request, auth }: HttpContextContract) {
    const { mockExamId, answers, conclusionTime } = await request.validate(
      MockExamsAnswersValidator
    )
    const user = auth.user as Client

    const mockResolution = await MockResolution.create({
      clientId: user.id,
      mockId: mockExamId,
      conclusionTime: conclusionTime,
    })

    const mockResponses = await MockResponses.createMany(
      answers.map((answer) => ({
        questionId: answer.questionId,
        clientResponse: answer.answer,
        resolutionId: mockResolution.id,
      }))
    )

    const query = (builder: ModelQueryBuilderContract<typeof MockExam, MockExam>) =>
      builder
        .where('mock_exams.id', mockExamId)
        .whereHas('mockResolution', (builder) =>
          builder.where('mock_resolutions.id', mockResolution.id)
        )

    const questionsMock = await Question.query()
      .select('id', 'title', 'description', 'explanation', 'is_true')
      .preload('mockResponses', (mockResponsesBuilder) => {
        mockResponsesBuilder.where('resolutionId', mockResolution.id)
      })
      .whereHas('mockExams', query)

    const correct = questionsMock.reduce((total, question) => {
      const answer = question.mockResponses?.[0]
        ? Boolean(question.isTrue) === Boolean(question.mockResponses[0]?.clientResponse)
          ? true
          : false
        : null
      return answer ? total + 1 : total
    }, 0)
    mockResolution.points = Number(((correct * 10) / questionsMock.length).toFixed(2))
    await mockResolution.save()

    return response.ok({
      id: mockResolution.id,
      mockResponses,
    })
  }
}
