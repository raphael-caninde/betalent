import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class QuestionErrorPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
  }
}

export class QuestionErrorAnswerValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    isAccepted: schema.boolean.optional(),
  })

  public messages: CustomMessages = {}
}
