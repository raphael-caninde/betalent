import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import ReorderMockExam from 'App/Jobs/ReorderMockExam/ReorderMockExam'
import MockQuestions from 'App/Models/MockQuestions'
import Question from 'App/Models/Question'
import {
  MockQuestionDestroyValidator,
  MockQuestionPaginateValidator,
  MockQuestionStoreValidator,
} from 'App/Validators/mocks/MockQuestionValidator'

export default class MockQuestionsController {
  public async index({ response, request }: HttpContextContract) {
    const { mockExamId } = await request.validate(MockQuestionPaginateValidator)

    const questions = await Question.query()
      .select('questions.id', 'questions.description', 'questions.title', 'mock_questions.position')
      .join('mock_questions', (builder) => {
        builder
          .on('mock_questions.question_id', 'questions.id')
          .onVal('mock_questions.mock_id', mockExamId)
      })
      .whereHas('questionsExams', (builder) => {
        builder.where('mockId', mockExamId)
      })
      .orderBy('mock_questions.position')

    return response.ok({ data: questions })
  }

  public async store({ response, request }: HttpContextContract) {
    const { mockExamId, questionIds } = await request.validate(MockQuestionStoreValidator)

    const mockQuestions = await MockQuestions.query().where('mockId', mockExamId)

    const initialPosition = mockQuestions.length
    const mockQuestionsToCreate: Array<{ mockId: number; questionId: number; position: number }> =
      []

    let idx = 0
    questionIds.forEach((questionId) => {
      if (!mockQuestions.filter((question) => question.questionId === questionId).length) {
        idx = idx + 1
        mockQuestionsToCreate.push({
          mockId: mockExamId,
          questionId: questionId,
          position: initialPosition + idx,
        })
      }
    })

    if (mockQuestionsToCreate.length > 0) {
      const questions = await MockQuestions.createMany(mockQuestionsToCreate)
      return response.ok(questions)
    }

    return response.ok({ message: 'Nothing changed' })
  }

  public async destroy({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const { mockExamId } = await request.validate(MockQuestionDestroyValidator)

    const mockQuestion = await MockQuestions.query()
      .where('mockId', mockExamId)
      .where('questionId', id)
      .firstOrNotFound()
    const position = mockQuestion.position
    mockQuestion.delete()

    Bull.add(new ReorderMockExam().key, { mockExamId: mockExamId, position: position })

    return response.noContent()
  }
}
