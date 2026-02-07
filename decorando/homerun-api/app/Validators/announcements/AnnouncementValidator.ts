import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'

export class AnnouncementValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    limit: schema.number.nullableAndOptional(),
    page: schema.number.nullableAndOptional(),
    hasClass: schema.boolean.nullableAndOptional(),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
  }
}

export class AnnouncementCreateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    type: schema.enum(['E-mail', 'Quadro de Aviso']),
    text: schema.string(),
    classId: schema.number.nullableAndOptional([
      rules.exists({ table: Class.table, column: 'id' }),
    ]),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'type.required': 'O tipo é obrigatório.',
    'text.required': 'O texto é obrigatório.',
  }
}

export class AnnouncementUpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string.nullableAndOptional(),
    type: schema.enum.nullableAndOptional(['E-mail', 'Quadro de Aviso']),
    text: schema.string.nullableAndOptional(),
    classId: schema.number.nullableAndOptional([
      rules.exists({ table: Class.table, column: 'id' }),
    ]),
  })

  public messages: CustomMessages = {}
}
