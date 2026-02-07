import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, schema } from '@ioc:Adonis/Core/Validator'

export default class Validator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    isPublished: schema.boolean(),
  })

  public messages: CustomMessages = {}
}
