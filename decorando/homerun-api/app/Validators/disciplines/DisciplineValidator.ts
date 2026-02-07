import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class FilterDisciplineValidator {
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

export class CreateDisciplineValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
  }
}

export class UpdateDisciplineValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
  }
}

export class ReorderDisciplineValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    disciplineId: schema.number(),
    newPosition: schema.number(),
  })

  public messages: CustomMessages = {
    'disciplineId.required': 'Uma disciplina é obrigatória.',
    'newPosition.required': 'A nova posição é obrigatória.',
  }
}
