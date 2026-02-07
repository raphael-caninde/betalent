import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Order from 'App/Models/Order'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    orderId: schema.number([rules.exists({ table: Order.table, column: 'id' })]),
    paymentMethod: schema.enum(['pix']),
    address: schema.object().members({
      cep: schema.string(),
      address: schema.string(),
      neighborhood: schema.string(),
      number: schema.string(),
      city: schema.string(),
      state: schema.string(),
      complement: schema.string.optional(),
    }),
    cpf: schema.string(),
  })

  public messages: CustomMessages = {}
}
