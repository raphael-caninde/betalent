import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

export class PaginatorValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number.optional(),
    perPage: schema.string.optional(),
    search: schema.string.optional([rules.search()]),
    date: schema.string.optional([rules.trim()]),
  })

  public messages: CustomMessages = {}
}
