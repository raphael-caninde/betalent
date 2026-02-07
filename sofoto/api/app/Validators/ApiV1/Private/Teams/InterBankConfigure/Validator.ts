import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, schema } from '@ioc:Adonis/Core/Validator'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    clientId: schema.string(),
    clientSecret: schema.string(),
    certificate: schema.file(),
    certificateKey: schema.file(),
    pixKey: schema.string(),
  })

  public messages: CustomMessages = {}
}
