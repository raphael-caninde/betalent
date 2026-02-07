import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import { passwordRegex, passwordRegexMessage } from 'App/Validators/utils'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string([rules.email(), rules.trim(), rules.toLowerCase()]),
  })

  public messages: CustomMessages = {}
}

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    token: schema.string([rules.minLength(40), rules.maxLength(40)]),
    password: schema.string([
      rules.minLength(8),
      rules.maxLength(180),
      rules.confirmed('passwordConfirmation'),
      rules.regex(passwordRegex),
    ]),
  })

  public messages: CustomMessages = {
    'password.regex': passwordRegexMessage,
  }
}
