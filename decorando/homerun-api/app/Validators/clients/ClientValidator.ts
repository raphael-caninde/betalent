import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'

export class ClientPaginateValidator {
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

export class ClientStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string({ trim: true }),
    email: schema.string({ trim: true }, [
      rules.unique({ table: 'clients', column: 'email' }),
      rules.email(),
    ]),
    password: schema.string(),
    cpfCnpj: schema.string.optional([rules.isCpfCnpj({ cpf: null, cnpj: null })]),
    phone: schema.string.optional(),
    whatsapp: schema.string.optional(),
    interest: schema.string.optional(),
    image: schema.file.optional(),
    code: schema.string.optional(),
    appFreeAccess: schema.date.optional(),
    cep: schema.string.optional(),
    number: schema.number.optional(),
    district: schema.string.optional(),
    city: schema.string.optional(),
    address: schema.string.optional(),
    state: schema.string.optional(),
    classes: schema.array
      .optional()
      .members(schema.number([rules.exists({ table: Class.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'name.regex': 'O nome deve conter apenas letras.',
    'email.required': 'O email é obrigatório.',
    'email.email': 'Por favor digite um email válido.',
    'email.unique': 'Este email já está cadastrado.',
    'password.required': 'A senha é obrigatória.',
  }
}

export class ClientEditValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string.optional({ trim: true }),
    phone: schema.string.optional(),
    whatsapp: schema.string.optional(),
    birthdate: schema.string.optional(),
    image: schema.file.optional(),
    code: schema.number.optional(),
    appFreeAccess: schema.date.optional(),
    cep: schema.string.optional(),
    number: schema.number.optional(),
    district: schema.string.optional(),
    city: schema.string.optional(),
    street: schema.string.optional(),
    uf: schema.string.optional(),
    classes: schema.array
      .optional()
      .members(schema.number([rules.exists({ table: Class.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'name.regex': 'O nome deve conter apenas letras.',
    'email.required': 'O email é obrigatório.',
    'email.email': 'Por favor digite um email válido.',
    'email.unique': 'Este email já está cadastrado.',
    'password.required': 'A senha é obrigatória.',
  }
}

export class ClientUpdateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string({ trim: true }),
    email: schema.string({ trim: true }, [
      rules.uniqueOrSame({ table: 'clients', column: 'email' }),
      rules.email(),
    ]),
    password: schema.string.optional(),
    cpfCnpj: schema.string.optional([rules.isCpfCnpj({ cpf: null, cnpj: null })]),
    birthdate: schema.string.optional(),
    phone: schema.string.optional(),
    whatsapp: schema.string.optional(),
    image: schema.file.optional(),
    code: schema.string.optional(),
    appFreeAccess: schema.date.optional(),
    cep: schema.string.optional(),
    number: schema.number.optional(),
    district: schema.string.optional(),
    city: schema.string.optional(),
    address: schema.string.optional(),
    state: schema.string.optional(),
    classes: schema.array
      .optional()
      .members(schema.number([rules.exists({ table: Class.table, column: 'id' })])),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'name.regex': 'O nome deve conter apenas letras.',
    'email.required': 'O email é obrigatório.',
    'email.email': 'Por favor digite um email válido.',
    'email.uniqueOrSame': 'Este email já está cadastrado.',
  }
}
