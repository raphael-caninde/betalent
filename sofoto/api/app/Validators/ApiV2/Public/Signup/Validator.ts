import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Client from 'App/Models/Client'
import { passwordRegexMessage } from 'App/Validators/utils'

export class AuthIndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string([rules.trim()]),
    telephone: schema.string([rules.trim(), rules.minLength(11)]),
    email: schema.string([
      rules.email(),
      rules.trim(),
      rules.toLowerCase(),
      rules.unique({
        table: Client.table,
        column: 'email',
        caseInsensitive: true,
      }),
      rules.confirmed('emailConfirmation'),
    ]),
    password: schema.string([
      rules.minLength(4),
      rules.maxLength(180),
      rules.confirmed('passwordConfirmation'),
    ]),
    instagram: schema.string.optional([rules.trim()]),
  })

  public messages: CustomMessages = {
    'password.regex': passwordRegexMessage,
  }
}
