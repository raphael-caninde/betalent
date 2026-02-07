import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Module from 'App/Models/Module'
import LibraryFile from 'App/Models/LibraryFile'

export class ContentsPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    search: schema.string.optional(),
    moduleId: schema.number([rules.exists({ table: Module.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'moduleId.exists': 'Esse módulo não existe.',
    'module.required': 'Um módulo é obrigatório.',
    'limit': 'Um limite é obrigatório.',
    'page': 'Uma página é obrigatória.',
  }
}

export class ContentsStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    moduleId: schema.number([rules.exists({ table: Module.table, column: 'id' })]),
    name: schema.string(),
    description: schema.string(),
    day: schema.number(),
    expirationDate: schema.string(),
    fileIds: schema.array
      .optional()
      .members(schema.number([rules.exists({ table: LibraryFile.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'module.exists': 'Esse módulo não existe.',
    'module.required': 'Um módulo é obrigatório.',
    'description.required': 'A descrição é obrigatório.',
    'name.required': 'O nome é obrigatório.',
    'day.required': 'O dia é obrigatório.',
    'expirationDate.required': 'A data de expiração é obrigatório.',
  }
}
export class ReorderContentValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    contentId: schema.number(),
    newPosition: schema.number(),
  })

  public messages: CustomMessages = {
    'contentId.required': 'Um conteúdo é obrigatório.',
    'newPosition.required': 'Uma nova posição é obrigatória.',
  }
}
