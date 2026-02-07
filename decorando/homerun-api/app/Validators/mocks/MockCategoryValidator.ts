import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class MockCategoryPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
  }
}

export class MockCategorySearchValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    search: schema.string.optional(),
  })
}

export class MockCategoryStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    isFree: schema.boolean(),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'isFree.required': 'A marcação "É gratuito" é obrigatório.',
  }
}
