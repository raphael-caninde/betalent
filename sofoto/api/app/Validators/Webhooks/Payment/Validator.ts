import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, schema } from '@ioc:Adonis/Core/Validator'

export default class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    txid: schema.string.optional(),
    data: schema.object.optional().members({
      id: schema.number.optional(),
    }),
  })

  public messages: CustomMessages = {}
}
