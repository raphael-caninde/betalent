import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Filter from 'App/Models/Filter'

export class FilterPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    type: schema.string(),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
    'type.required': 'O tipo é obrigatório.',
  }
}

export class FilterStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string([rules.unique({ table: Filter.table, column: 'name' })]),
    typeId: schema.number([rules.exists({ table: 'filter_types', column: 'id' })]),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'typeId.required': 'O tipo é obrigatório.',
    'typeId.exists': 'Este tipo não existe.',
  }
}
