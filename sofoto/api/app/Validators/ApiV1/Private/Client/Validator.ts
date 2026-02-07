import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Client from 'App/Models/Client'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string([
      rules.email(),
      rules.trim(),
      rules.toLowerCase(),
      rules.unique({
        table: Client.table,
        column: 'email',
        caseInsensitive: true,
      }),
    ]),
    name: schema.string([rules.trim()]),
  })

  public messages: CustomMessages = {}
}

export class UpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string.optional([
      rules.email(),
      rules.trim(),
      rules.toLowerCase(),
      rules.uniqueOrSame({
        table: Client.table,
        column: 'email',
      }),
    ]),
    telephone: schema.string.optional([rules.trim()]),
    name: schema.string.optional([rules.trim()]),
  })

  public messages: CustomMessages = {}
}
