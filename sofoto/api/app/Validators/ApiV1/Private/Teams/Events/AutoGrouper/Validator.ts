import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    startTime: schema.string(),
    endTime: schema.string(),
    tags: schema.array().members(schema.number([rules.exists({ table: 'tags', column: 'id' })])),
    userId: schema.number([rules.exists({ table: 'users', column: 'id' })]),
    groupSize: schema.number(),
    maxPhotoInterval: schema.number(),
    maxPhotographerInterval: schema.number(),
  })

  public messages: CustomMessages = {}
}
