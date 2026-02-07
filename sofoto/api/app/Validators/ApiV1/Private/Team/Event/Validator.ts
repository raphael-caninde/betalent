import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'
import Team from 'App/Models/Team'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    title: schema.string([
      rules.unique({
        table: Event.table,
        column: 'title',
        caseInsensitive: true,
      }),
    ]),
    type: schema.enum(['primary', 'secondary']),
    eventId: schema.number.optional([rules.exists({ table: Event.table, column: 'id' })]),
    occurredAt: schema.date({ format: 'yyyy-MM-dd' }),
    eventAddress: schema.string([rules.trim()]),
    eventStart: schema.string([rules.trim()]),
    eventEnd: schema.string([rules.trim()]),
    eventBanner: schema.file.optional(),
    teamId: schema.number.optional([rules.exists({ table: Team.table, column: 'id' })]),
  })

  public messages: CustomMessages = {}
}

export class UpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    title: schema.string.optional([
      rules.unique({
        table: Event.table,
        column: 'title',
        caseInsensitive: true,
      }),
    ]),
    type: schema.enum(['primary', 'secondary']),
    eventId: schema.number.optional([rules.exists({ table: Event.table, column: 'id' })]),
    occurredAt: schema.date.optional({ format: 'yyyy-MM-dd' }),
    eventAddress: schema.string.optional([rules.trim()]),
    eventStart: schema.string.optional([rules.trim()]),
    eventEnd: schema.string.optional([rules.trim()]),
    eventBanner: schema.file.optional(),
  })

  public messages: CustomMessages = {}
}
