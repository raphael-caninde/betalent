import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import Product from 'App/Models/Product'
import Team from 'App/Models/Team'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    status: schema.string.optional(),
    teamId: schema.number.optional([rules.exists({ table: Team.table, column: 'id' })]),
  })
}

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    teamId: schema.number([rules.exists({ table: Team.table, column: 'id' })]),
    eventId: schema.number.optional([
      rules.exists({
        table: Event.table,
        column: 'id',
      }),
    ]),
    images: schema.array.optional().members(
      schema.string([
        rules.exists({
          table: Image.table,
          column: 'code',
          where: {
            // eslint-disable-next-line camelcase
            event_id: this.ctx.request.body().eventId,
          },
        }),
      ])
    ),
    type: schema.enum(['physical', 'digital', 'images']),
    products: schema.array.optional().members(
      schema.object().members({
        productId: schema.number([rules.exists({ table: Product.table, column: 'id' })]),
        imageCode: schema.number([rules.exists({ table: Image.table, column: 'code' })]),
      })
    ),
    value: schema.number(),
    email: schema.string([rules.email(), rules.trim(), rules.toLowerCase()]),
    name: schema.string([rules.trim()]),
    telephone: schema.string.nullableAndOptional(),
  })

  public messages: CustomMessages = {}
}

export class UpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    type: schema.enum(['physical', 'digital', 'images']),
  })
}
