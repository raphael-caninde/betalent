import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import Image from 'App/Models/Image'

export class IndexValidator {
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
  })

  public messages: CustomMessages = {}
}
