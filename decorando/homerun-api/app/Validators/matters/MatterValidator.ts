import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class FilterMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    disciplineId: schema.number.nullable(),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
  }
}

export class CreateMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    disciplineId: schema.number([rules.exists({ table: 'disciplines', column: 'id' })]),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'disciplineId.required': 'Uma disciplina é obrigatória.',
    'disciplineId.exists': 'A disciplina não existe.',
  }
}

export class UpdateMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    disciplineId: schema.number([rules.exists({ table: 'disciplines', column: 'id' })]),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'disciplineId.required': 'Uma disciplina é obrigatória.',
    'disciplineId.exists': 'A disciplina não existe.',
  }
}

export class ReorderMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    matterId: schema.number(),
    newPosition: schema.number(),
  })

  public messages: CustomMessages = {
    'matterId.required': 'Um assunto é obrigatório.',
    'newPosition.required': 'A nova posição é obrigatória.',
  }
}
