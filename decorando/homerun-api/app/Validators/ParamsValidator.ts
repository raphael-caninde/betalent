import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Question from 'App/Models/Question'
import Notebook from 'App/Models/Notebook'
import Client from 'App/Models/Client'

export class QuestionIdParamValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      questionId: schema.number([
        rules.exists({
          table: Question.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class NotebookIdParamValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      notebookId: schema.number([
        rules.exists({
          table: Notebook.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class ClientIdParamValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    params: schema.object().members({
      clientId: schema.string([
        rules.exists({
          table: Client.table,
          column: 'id',
        }),
      ]),
    }),
  })

  public messages: CustomMessages = {}
}

export class PaginationValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
  })

  public messages: CustomMessages = {
    'page.required': 'A página é um campo obrigatório!',
    'limit.required': 'O limite de itens é obrigatório!',
  }
}
