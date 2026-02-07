import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'

export class ModulesPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number.optional(),
    limit: schema.number.optional(),
    search: schema.string.optional(),
  })
}

export class ModulesSearchValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {}
}

export class ModulesStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    isFree: schema.boolean(),
    showPercentage: schema.boolean(),
    url: schema.string(),
    description: schema.string.optional(),
    image: schema.file.optional({ extnames: ['png', 'jpg'] }),
    categoryId: schema.number([rules.exists({ table: 'categories', column: 'id' })]),
    classIds: schema
      .array()
      .members(schema.number([rules.exists({ table: Class.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'isFree.required': 'A marcação "É gratuito" é obrigatória.',
    'url.required': 'A url é obrigatória.',
    'classIds.required': 'Pelo menos 1 classe é necessária.',
  }
}
