import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Team from 'App/Models/Team'

export default class TeamSlugValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    teamSlug: schema.string([rules.exists({ table: Team.table, column: 'slug' })]),
  })

  public messages: CustomMessages = {}
}
