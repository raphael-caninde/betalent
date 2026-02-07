import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import { passwordRegex, passwordRegexMessage } from 'App/Validators/utils'

export class AuthIndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string([rules.email(), rules.trim(), rules.toLowerCase()]),
    password: schema.string([rules.minLength(8), rules.maxLength(180), rules.regex(passwordRegex)]),
  })

  public messages: CustomMessages = {
    'password.regex': passwordRegexMessage,
  }
}
