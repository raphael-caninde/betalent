import { schema } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class ImportDatabaseValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    param: schema.string.optional(),
  })
}
