import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import { passwordRegexMessage } from 'App/Validators/utils'

export class AuthIndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string([rules.email(), rules.trim(), rules.toLowerCase()]),
    password: schema.string([rules.minLength(4), rules.maxLength(180)]),
  })

  public messages: CustomMessages = {
    'password.regex': passwordRegexMessage,
  }
}

export class WhatsAppTokenValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string([rules.email(), rules.trim(), rules.toLowerCase()]),
  })

  public messages = {
    'email.required': 'Email is mandatory',
    'email.email': 'Email must have a valid format',
  }
}

export class WhatsAppAuthValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string([rules.email(), rules.trim(), rules.toLowerCase()]),
    token: schema.string({}, [rules.required(), rules.minLength(6), rules.maxLength(6)]),
  })

  public messages = {
    'email.required': 'Email is mandatory',
    'email.email': 'Email must have a valid format',
    'token.required': 'Token is mandatory',
    'token.minLength': 'Token must have 6 digits',
    'token.maxLength': 'Token must have 6 digits',
  }
}
