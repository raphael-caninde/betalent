import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    cep: schema.string([rules.minLength(8), rules.maxLength(8)]),
    address: schema.string(),
    neighborhood: schema.string(),
    number: schema.string(),
    complement: schema.string.optional(),
    city: schema.string(),
    state: schema.string(),
    isChargeAddress: schema.boolean(),
  })

  public messages: CustomMessages = {}
}
