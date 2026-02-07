import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class StatusMigrationValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'page.required': 'A página é um campo obrigatório!',
    'limit.required': 'O limite de itens é obrigatório!',
  }
}
