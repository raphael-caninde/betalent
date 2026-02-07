import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Image from 'App/Models/Image'
import Tag from 'App/Models/Tag'

export default class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    images: schema
      .array()
      .members(schema.number([rules.exists({ table: Image.table, column: 'id' })])),
    tags: schema.array().members(
      schema.number([
        rules.exists({
          table: Tag.table,
          column: 'id',
          where: {
            type: 'generic',
          },
        }),
      ])
    ),
  })

  public messages: CustomMessages = {}
}
