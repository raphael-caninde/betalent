import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import { orientation } from 'App/Models/Watermark'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    image: schema.file(),
    orientation: schema.enum(orientation),
    codeX: schema.number([rules.unsigned()]),
    codeY: schema.number([rules.unsigned()]),
    dateX: schema.number([rules.unsigned()]),
    dateY: schema.number([rules.unsigned()]),
  })

  public messages: CustomMessages = {}
}
