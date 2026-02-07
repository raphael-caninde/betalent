import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import SubMatter from 'App/Models/SubMatter'
import MockExam from 'App/Models/MockExam'

export class FilterSubMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    matterId: schema.number.optional([rules.exists({ table: 'matters', column: 'id' })]),
    search: schema.string.optional(),
  })

  public messages: CustomMessages = {
    'limit.required': 'Um limite é obrigatório.',
    'page.required': 'Uma página é obrigatória.',
  }
}

export class CreateSubMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    matterId: schema.number([rules.exists({ table: 'matters', column: 'id' })]),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'matterId.required': 'Um assunto é necessário.',
    'matterId.exists': 'Esse assunto não existe.',
  }
}

export class UpdateSubMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    matterId: schema.number([rules.exists({ table: 'matters', column: 'id' })]),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'matterId.required': 'Um assunto é necessário.',
    'matterId.exists': 'Esse assunto não existe.',
  }
}

export class ReorderSubMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    subMatterId: schema.number(),
    newPosition: schema.number(),
  })

  public messages: CustomMessages = {
    'submatterId.required': 'Um subassunto é necessário.',
    'newPosition.required': 'A nova posição é obrigatória.',
  }
}

export class QuestionSubMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    submatterId: schema.number.optional([rules.exists({ table: SubMatter.table, column: 'id' })]),
    search: schema.string.optional(),
    mockId: schema.number.optional([rules.exists({ table: MockExam.table, column: 'id' })]),
    limit: schema.number.optional(),
    page: schema.number.optional(),
  })

  public messages: CustomMessages = {
    'submatterId.required': 'Um subassunto é necessário.',
    'submatterId.exists': 'Esse subassunto não existe.',
  }
}
