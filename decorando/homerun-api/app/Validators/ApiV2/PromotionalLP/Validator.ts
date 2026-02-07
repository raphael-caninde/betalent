import { schema, type CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string({}, [rules.required(), rules.minLength(3), rules.maxLength(255)]),
    email: schema.string({}, [
      rules.required(),
      rules.email(),
      rules.unique({ table: Client.table, column: 'email' }),
    ]),
    token: schema.string(),
    phone: schema.string(),
  })

  public messages: CustomMessages = {
    'name.required': 'O campo nome é obrigatório.',
    'name.minLength': 'O campo nome deve ter pelo menos 3 caracteres.',
    'name.maxLength': 'O campo nome não pode ter mais de 255 caracteres.',
    'email.required': 'O campo email é obrigatório.',
    'email.email': 'O campo email deve ser um endereço de email válido.',
    'email.unique': 'Este email já está em uso.',
    'token.required': 'Captcha obrigatório.',
    'phone.required': 'O campo telefone é obrigatório.',
  }
}
