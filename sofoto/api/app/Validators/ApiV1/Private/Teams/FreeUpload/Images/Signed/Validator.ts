import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'

export class IndexValidator {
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
  })

  public messages: CustomMessages = {}
}
