import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Team from 'App/Models/Team'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    team: schema.number.optional([rules.exists({ table: Team.table, column: 'id' })]),
  })

  public messages: CustomMessages = {}
}
