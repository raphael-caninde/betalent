import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Order from 'App/Models/Order'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number.optional(),
    perPage: schema.number.optional(),
    search: schema.string.optional([rules.search()]),
    status: schema.enum([
      'pending',
      'paid',
      'refunded',
      'delivered',
      'draft',
      'cancelled',
    ] as const),
  })

  public messages: CustomMessages = {}
}

export class UpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    price: schema.number.optional(),
    daysToDeliver: schema.number.optional(),
  })

  public messages: CustomMessages = {}
}

export class DownloadOrder {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    orderId: schema.number.optional([rules.exists({ table: Order.table, column: 'id' })]),
  })

  public messages: CustomMessages = {}
}
