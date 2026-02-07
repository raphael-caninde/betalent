import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Image from 'App/Models/Image'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    images: schema.array([rules.minLength(2)]).members(
      schema.number([
        rules.exists({
          table: Image.table,
          column: 'id',
          where: {
            group: null,
          },
        }),
      ])
    ),
  })

  public messages: CustomMessages = {}
}
