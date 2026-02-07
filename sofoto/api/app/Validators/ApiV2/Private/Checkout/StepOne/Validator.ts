import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import Image from 'App/Models/Image'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    // images: schema.array().members(
    //   schema.number([
    //     rules.exists({
    //       table: Image.table,
    //       column: 'id',
    //     }),
    //   ])
    // ),
    purchases: schema.array().members(
      schema.object().members({
        type: schema.enum(['combo', 'image']),
        groupId: schema.string.optional([rules.exists({ table: Image.table, column: 'group' })]),
        eventImages: schema.object.optional().members({
          eventId: schema.number([rules.exists({ table: Event.table, column: 'id' })]),
          imagesId: schema
            .array()
            .members(schema.number([rules.exists({ table: Image.table, column: 'id' })])),
        }),
      })
    ),
  })

  public messages: CustomMessages = {}
}
