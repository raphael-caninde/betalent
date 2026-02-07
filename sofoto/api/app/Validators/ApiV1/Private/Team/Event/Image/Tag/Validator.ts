import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Tag from 'App/Models/Tag'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    mainType: schema.number([
      rules.exists({
        table: Tag.table,
        column: 'id',
        where: { type: 'mainType' },
      }),
    ]),
    subType: schema.number.optional([
      rules.exists({
        table: Tag.table,
        column: 'id',
        where: { type: 'subType' },
      }),
    ]),
    generic: schema.array.optional().members(
      schema.number([
        rules.exists({
          table: Tag.table,
          column: 'id',
          where: { type: 'generic' },
        }),
      ])
    ),
  })

  public messages: CustomMessages = {}
}
