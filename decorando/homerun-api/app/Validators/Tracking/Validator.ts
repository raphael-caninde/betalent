import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    clientId: schema.string([
      rules.exists({
        table: Client.table,
        column: 'id',
      }),
    ]),
    action: schema.string(),
  })

  public messages: CustomMessages = {}
}
