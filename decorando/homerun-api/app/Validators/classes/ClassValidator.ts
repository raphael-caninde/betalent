import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'

export class ClassPaginateValidator {
  constructor(protected ctx: HttpContextContract) {}
  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
    search: schema.string.optional(),
    clientId: schema.string.optional([rules.exists({ table: Client.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'page.required': 'A página é um campo obrigatório!',
    'limit.required': 'O limite de itens é obrigatório!',
  }
}

export class ClassStoreValidator {
  constructor(protected ctx: HttpContextContract) {}
  public schema = schema.create({
    name: schema.string(),
    period: schema.string(),
    pdf: schema.boolean(),
    question: schema.boolean(),
    general: schema.boolean(),
    isPaid: schema.boolean(),
    imageUrl: schema.file.optional({ extnames: ['png', 'jpg'] }),
    description: schema.string.optional(),
    showExpiration: schema.boolean(),
    expirationMessage: schema.string.optional(),
    clientsCsv: schema.file.optional({ extnames: ['csv'] }),
    codes: schema.string(),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
    'period.required': 'O periodo é obrigatório.',
    'pdf.required': 'A marcação "PDF" é obrigatório.',
    'question.required': 'A marcação "Questões" é obrigatório.',
    'general.required': 'A marcação "Acesso Geral" é obrigatório.',
    'isPaid.required': 'A marcação "Pago" é obrigatório.',
    'showExpiration.required': 'A marcação "Mostrar mensagem de expiração" é obrigatório.',
    'codes.required': 'É obrigatório pelo menos 1 código.',
  }
}
