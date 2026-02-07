import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import MockCategories from 'App/Models/MockCategories'
import MockExam from 'App/Models/MockExam'
import Class from 'App/Models/Class'

export class AllMockExamsPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number.optional(),
    limit: schema.number.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
  }
}

export class MockExamsValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number.optional(),
    limit: schema.number.optional(),
    categoryId: schema.number([rules.exists({ table: MockCategories.table, column: 'id' })]),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
    'category.required': 'Uma categoria é obrigatória.',
    'category.exists': 'A categoria não existe.',
  }
}

export class MockExamsPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    categoryId: schema.number([rules.exists({ table: MockCategories.table, column: 'id' })]),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
    'category.required': 'Uma categoria é obrigatória.',
    'category.exists': 'A categoria não existe.',
  }
}

export class MockExamsStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    categoryId: schema.number([rules.exists({ table: MockCategories.table, column: 'id' })]),
    name: schema.string(),
    classIds: schema
      .array()
      .members(schema.number([rules.exists({ table: Class.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'categoryId.required': 'Uma categoria é obrigatória.',
    'categoryId.exists': 'A categoria não existe.',
    'name.required': 'O nome é obrigatório.',
    'classIds.required': 'Pelo menos 1 turma é obrigatório.',
  }
}

export class MockExamsUpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    classIds: schema
      .array()
      .members(schema.number([rules.exists({ table: Class.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'classIds.required': 'Pelo menos 1 turma é obrigatório.',
  }
}

export class MockExamsAnswersValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    mockExamId: schema.number([rules.exists({ table: MockExam.table, column: 'id' })]),
    answers: schema
      .array()
      .members(schema.object().members({ questionId: schema.number(), answer: schema.boolean() })),
    conclusionTime: schema.string(),
  })

  public messages: CustomMessages = {
    'mockExamId.required': 'Um simulado é obrigatório.',
    'mockExamId.exists': 'Esse simulado não existe.',
    'answers.required': 'Pelo menos 1 resposta é obrigatório',
  }
}

export class MockExamsTrainingAnswersValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    questionId: schema.number(),
    answer: schema.boolean(),
  })

  public messages: CustomMessages = {
    'mockExamId.required': 'Um simulado é obrigatório.',
    'mockExamId.exists': 'Esse simulado não existe.',
    'answers.required': 'Pelo menos 1 resposta é obrigatório',
  }
}
