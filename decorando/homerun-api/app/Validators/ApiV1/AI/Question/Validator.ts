import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    isApproved: schema.boolean(),
    refuseReason: schema.string.optional(),
    questionIds: schema.array().members(schema.number()),
  })

  public messages: CustomMessages = {}
}
