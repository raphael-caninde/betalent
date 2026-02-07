import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Image from 'App/Models/Image'

export class OutGroupValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      id: schema.number([
        rules.exists({
          table: Image.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}
