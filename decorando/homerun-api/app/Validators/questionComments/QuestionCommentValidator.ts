import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    isWeb: schema.boolean.optional(),
  })

  public messages: CustomMessages = {}
}
export class QuestionCommentPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({ page: schema.number(), limit: schema.number() })

  public messages: CustomMessages = {}
}

export class QuestionErrorAnswerValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    answer: schema.string.optional(),
    isCorrected: schema.boolean.optional(),
  })

  public messages: CustomMessages = {}
}
