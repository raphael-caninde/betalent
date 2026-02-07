import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class ClientFilterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    filters: schema.object().members({
      discipline: schema.array().members(schema.number()),
      matter: schema.array().members(schema.number()),
      submatter: schema.array().members(schema.number()),
      year: schema.array().members(schema.number()),
      position: schema.array().members(schema.number()),
      jury: schema.array().members(schema.number()),
      institution: schema.array().members(schema.number()),
      article: schema.array().members(schema.number()),
    }),
  })

  public messages: CustomMessages = {}
}

export class ClientFilterUpdateValidator {
  constructor(protected ctx: HttpContextContract) {}
  public schema = schema.create({
    name: schema.string(),
  })
  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
  }
}
