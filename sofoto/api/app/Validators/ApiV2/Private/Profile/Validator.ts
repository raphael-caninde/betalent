import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, schema } from '@ioc:Adonis/Core/Validator'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string.optional(),
    email: schema.string(),
    telephone: schema.string.optional(),
    cpf: schema.string.optional(),
    bike: schema.string.optional(),
    instagram: schema.string.optional(),
    avatar: schema.file.optional(),
  })

  public messages: CustomMessages = {}
}
