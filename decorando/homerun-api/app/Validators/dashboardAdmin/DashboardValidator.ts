import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class DashboardValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    year: schema.number.optional(),
    month: schema.number.optional(),
  })

  public messages: CustomMessages = {}
}
