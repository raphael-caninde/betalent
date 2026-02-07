import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, schema } from '@ioc:Adonis/Core/Validator'

import { orientation } from 'App/Models/Watermark'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    orientation: schema.enum(orientation),
  })

  public messages: CustomMessages = {}
}
