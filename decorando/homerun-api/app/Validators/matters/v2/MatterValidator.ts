import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class FilterMatterValidatorV2 {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    search: schema.string.optional(),
    params: schema.object().members({
      disciplineId: schema.number(),
    }),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
  }
}
