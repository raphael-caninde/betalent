import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Event from 'App/Models/Event'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    eventId: schema.number.optional([rules.exists({ table: Event.table, column: 'id' })]),
  })

  public messages: CustomMessages = {}
}
