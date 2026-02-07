import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import Tag from 'App/Models/Tag'
import User from 'App/Models/User'

export class IndexValidator {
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
    groupFilter: schema.enum.optional(['withGroups', 'withoutGroups', 'all']),
    ownerFilter: schema.number.optional([
      rules.exists({
        table: User.table,
        column: 'id',
      }),
    ]),
    noTagsFilter: schema.boolean.optional(),
    initialHour: schema.string.optional(),
    finalHour: schema.string.optional(),
    minConfidence: schema.number.optional(),
    maxConfidence: schema.number.optional(),
    status: schema.string.optional(),
  })

  public messages: CustomMessages = {}
}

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
    tags: schema.object().members({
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
    }),
  })

  public messages: CustomMessages = {}
}
