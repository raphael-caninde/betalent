import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import MockExam from 'App/Models/MockExam'

export default class MockExamRakingValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    mockExamId: schema.number([rules.exists({ table: MockExam.table, column: 'id' })]),
    limit: schema.number.optional(),
  })

  public messages: CustomMessages = {
    'mockExamId.required': 'Um simulado é obrigatório.',
    'mockExamId.exists': 'Este simulado não existe.',
  }
}
