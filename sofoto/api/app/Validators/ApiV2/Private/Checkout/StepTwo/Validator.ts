import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Order from 'App/Models/Order'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    orderId: schema.number([
      rules.exists({
        table: Order.table,
        column: 'id',
      }),
    ]),
    paymentMethod: schema.enum(['pix']),
  })

  public messages: CustomMessages = {}
}
