import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import MockExam from 'App/Models/MockExam'
import Question from 'App/Models/Question'

export class MockQuestionPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    mockExamId: schema.number([rules.exists({ table: MockExam.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'mockExamId.required': 'Um simulado é necessário.',
    'mockExamId.exists': 'Esse simulado não existe.',
  }
}

export class MockQuestionStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    mockExamId: schema.number([rules.exists({ table: MockExam.table, column: 'id' })]),
    questionIds: schema
      .array()
      .members(schema.number([rules.exists({ table: Question.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'mockExamId.required': 'Um simulado é necessário.',
    'mockExamId.exists': 'Esse simulado não existe.',
    'questionsIds.required': 'Pelo menos 1 questão é necessária.',
  }
}

export class MockQuestionDestroyValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    mockExamId: schema.number([rules.exists({ table: MockExam.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'mockExamId.required': 'Um simulado é necessário.',
    'mockExamId.exists': 'Esse simulado não existe.',
  }
}
