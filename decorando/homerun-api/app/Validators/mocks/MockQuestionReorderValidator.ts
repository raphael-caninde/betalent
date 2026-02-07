import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import MockExam from 'App/Models/MockExam'

export default class MockQuestionReorderValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    newPosition: schema.number(),
    questionId: schema.number([rules.exists({ table: Question.table, column: 'id' })]),
    mockExamId: schema.number([rules.exists({ table: MockExam.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'mockExamId.required': 'Um simulado é necessário.',
    'mockExamId.exists': 'Esse simulado não existe.',
    'newPosition.required': 'A nova posição é obrigatória.',
    'questionId.required': 'Uma questão é necessária.',
    'questionId.exists': 'Essa questão não existe.',
  }
}
