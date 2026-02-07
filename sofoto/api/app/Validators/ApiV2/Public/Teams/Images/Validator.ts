import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Tag from 'App/Models/Tag'

export default class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    tags: schema.array.optional().members(
      schema.number([
        rules.exists({
          table: Tag.table,
          column: 'id',
        }),
      ])
    ),
    code: schema.string.optional(),
    date: schema.string.optional(),
    cameras: schema.array.optional().members(schema.string()),
    startTime: schema.string.optional(),
  })

  public messages: CustomMessages = {}
}

export class PriceIndex {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    slug: schema.string([rules.trim(), rules.toLowerCase()]),
  })

  public messages: CustomMessages = {}
}
