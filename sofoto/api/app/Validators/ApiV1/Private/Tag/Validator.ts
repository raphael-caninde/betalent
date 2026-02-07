import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Tag, { type } from 'App/Models/Tag'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    parentId: schema.number.optional([
      rules.requiredWhen('type', '=', 'subType'),
      rules.exists({
        table: Tag.table,
        column: 'id',
        caseInsensitive: true,
        where: { type: 'mainType' },
      }),
    ]),
    title: schema.string(),
    type: schema.enum(type),
  })

  public messages: CustomMessages = {}
}
