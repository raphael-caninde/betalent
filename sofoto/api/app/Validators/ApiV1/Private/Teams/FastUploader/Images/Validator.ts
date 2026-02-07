import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import Image from 'App/Models/Image'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    fileName: schema.string([
      rules.uniqueImage({
        table: Image.table,
        column: 'preview_link',
        caseInsensitive: true,
        customFieldPath: ['params', 'eventId'],
        customFieldPrefix: 'event',
      }),
    ]),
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
    tags: schema.array().members(schema.string()),
  })

  public messages: CustomMessages = {}
}
