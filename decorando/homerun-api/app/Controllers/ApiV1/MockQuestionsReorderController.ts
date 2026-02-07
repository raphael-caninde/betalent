import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import MockExam from 'App/Models/MockExam'
import Question from 'App/Models/Question'
import MockQuestionReorderValidator from 'App/Validators/mocks/MockQuestionReorderValidator'

export default class MockQuestionsReorderController {
  public async store({ response, request }: HttpContextContract) {
    const { questionId, newPosition, mockExamId } = await request.validate(
      MockQuestionReorderValidator
    )

    const question = await Question.query()
      .preload('mockExams', (builder) => {
        builder.where('mock_id', mockExamId)
        builder.pivotColumns(['position'])
      })
      .where('id', questionId)
      .first()
    if (!question) {
      return response.abort({ message: 'question not found' })
    }

    const oldPosition = question.mockExams[0].$extras.pivot_position

    let lowerPosition: number = 0
    let higherPosition: number = 0

    if (newPosition === 0) {
      return response.abort({ message: 'new position need to be bigger than 0' })
    } else if (oldPosition === newPosition) {
      return response.abort({ message: 'same position' })
    } else if (oldPosition > newPosition) {
      lowerPosition = newPosition
      higherPosition = oldPosition
    } else {
      lowerPosition = oldPosition
      higherPosition = newPosition
    }

    const mockExam = await MockExam.query()
      .where('id', mockExamId)
      .preload('questions', (query) => {
        query.pivotColumns(['position'])
      })
      .first()

    const questionMockExams = mockExam!['questions'].map((question) => {
      let position: number = question.$extras.pivot_position
      let currentQuestionId: number = question.$extras.pivot_question_id
      if (
        question.$extras.pivot_position >= lowerPosition &&
        question.$extras.pivot_position <= higherPosition
      ) {
        if (currentQuestionId === questionId) {
          position = newPosition
        } else {
          if (lowerPosition === newPosition) {
            position = question.$extras.pivot_position + 1
          } else {
            position = question.$extras.pivot_position - 1
          }
        }
      }
      return {
        position: position,
        questionId: currentQuestionId,
      }
    })
    questionMockExams.forEach((element) => {
      mockExam!.related('questions').detach([element['questionId']])
    })
    mockExam!.save()

    questionMockExams.forEach((element) => {
      mockExam!.related('questions').attach({
        [element['questionId']]: { position: element['position'] },
      })
    })

    return response.ok({ questionMockExams })
  }
}
