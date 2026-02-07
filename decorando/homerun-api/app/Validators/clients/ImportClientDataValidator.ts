import { schema } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class ImportClientDataValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    clientId: schema.number.optional(),
    clientEmail: schema.string.optional(),
    table: schema.string.optional(),
  })
}
