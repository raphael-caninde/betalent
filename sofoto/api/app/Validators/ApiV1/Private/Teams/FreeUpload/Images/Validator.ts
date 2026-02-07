import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import User from 'App/Models/User'

export class FreeValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    fileName: schema.string(),
    params: schema.object().members({
      eventId: schema.number([
        rules.exists({
          table: Event.table,
          column: 'id',
        }),
      ]),
    }),
    code: schema.string(),
    takenAt: schema.date({
      format: 'yyyy-MM-dd HH:mm:ss',
    }),
    tags: schema.array.optional().members(schema.string()),
    tagsToUpdate: schema.array().members(schema.string()),
    status: schema.string.optional(),
    ownerId: schema.number.optional([rules.exists({ table: User.table, column: 'id' })]),
    withTags: schema.boolean.optional(),
  })

  public messages: CustomMessages = {}
}
