import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import Tag from 'App/Models/Tag'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    code: schema.string.optional(),
    ocurredAt: schema.date.optional(),
    tags: schema.array.optional().members(
      schema.number([
        rules.exists({
          table: Tag.table,
          column: 'id',
        }),
      ])
    ),
    event: schema.number.optional([
      rules.exists({
        table: Event.table,
        column: 'id',
      }),
    ]),
  })

  public messages: CustomMessages = {}
}
