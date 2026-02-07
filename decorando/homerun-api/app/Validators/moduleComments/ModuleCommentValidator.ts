import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Content from 'App/Models/Content'

export class ModuleCommentPaginateValidator {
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

export class ModuleCommentAnswerValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    answer: schema.string.optional(),
    isApproved: schema.boolean.optional(),
  })

  public messages: CustomMessages = {}
}

export class ModuleCommentValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    contentId: schema.number([rules.exists({ table: Content.table, column: 'id' })]),
    message: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'contentId.required': 'Um conteúdo é necessário.',
    'contentId.exists': 'Esse contéudo não existe.',
  }
}
