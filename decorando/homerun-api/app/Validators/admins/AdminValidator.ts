import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Admin from 'App/Models/Admin'

export class AdminPaginateValidator {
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

export class AdminStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    email: schema.string({ trim: true }, [
      rules.email(),
      rules.unique({ table: 'admins', column: 'email' }),
    ]),
    password: schema.string(),
    roles: schema.array().members(schema.number([rules.exists({ table: 'roles', column: 'id' })])),
    image: schema.file.optional(),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'email.required': 'O email é obrigatório.',
    'email.email': 'Por favor digite um email válido.',
    'email.unique': 'Este email já está cadastrado.',
    'passwrod.required': 'A senha é obrigatória.',
    'roles.required': 'Um cargo é obrigatório.',
  }
}
export class AdminUpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    email: schema.string({ trim: true }, [
      rules.email(),
      rules.uniqueOrSame({ table: Admin.table, column: 'email' }),
    ]),
    password: schema.string(),
    roles: schema.array().members(schema.number([rules.exists({ table: 'roles', column: 'id' })])),
    image: schema.file.optional(),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'email.required': 'O email é obrigatório.',
    'email.email': 'Por favor digite um email válido.',
    'email.uniqueOrSame': 'Este email já está cadastrado.',
    'passwrod.required': 'A senha é obrigatória.',
    'roles.required': 'Um cargo é obrigatório.',
  }
}
