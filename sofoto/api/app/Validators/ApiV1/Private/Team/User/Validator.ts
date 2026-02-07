import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Team from 'App/Models/Team'
import User from 'App/Models/User'
import { passwordRegex, passwordRegexMessage } from 'App/Validators/utils'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string([
      rules.email(),
      rules.trim(),
      rules.toLowerCase(),
      rules.unique({
        table: User.table,
        column: 'email',
        caseInsensitive: true,
      }),
    ]),
    userTeamId: schema.number([
      rules.exists({
        table: Team.table,
        column: 'id',
      }),
    ]),
    name: schema.string([rules.trim()]),
    password: schema.string([
      rules.minLength(8),
      rules.maxLength(180),
      rules.confirmed('passwordConfirmation'),
      rules.regex(passwordRegex),
    ]),
    role: schema.enum(['admin', 'photographer'] as const),
  })

  public messages: CustomMessages = {
    'password.regex': passwordRegexMessage,
  }
}

export class UpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    email: schema.string.optional([
      rules.email(),
      rules.trim(),
      rules.toLowerCase(),
      rules.uniqueOrSame({
        table: User.table,
        column: 'email',
      }),
    ]),
    name: schema.string.optional([rules.trim()]),
    role: schema.enum(['admin', 'photographer'] as const),
    camera: schema.string.optional([rules.trim()]),
  })

  public messages: CustomMessages = {}
}

export class DestroyValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    forceDelete: schema.boolean(),
  })

  public messages: CustomMessages = {}
}
