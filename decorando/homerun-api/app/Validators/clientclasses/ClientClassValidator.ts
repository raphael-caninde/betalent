import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'

export default class ClientClassValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    expirationDate: schema.string.optional(),
    registerDate: schema.date.optional(),
    isRefunded: schema.boolean.optional(),
    clientId: schema.string([rules.exists({ table: Client.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'clientId.required': 'Um cliente é obrigatório.',
    'clientId.exists': 'Este cliente não existe.',
  }
}
