import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Client from 'App/Models/Client'

export class ShowValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    orderId: schema.string.optional(),
    clientId: schema.number.optional([rules.exists({ table: Client.table, column: 'id' })]),
  })

  public messages: CustomMessages = {}
}
