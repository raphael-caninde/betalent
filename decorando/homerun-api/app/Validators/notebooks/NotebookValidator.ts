import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Notebook from 'App/Models/Notebook'
import Question from 'App/Models/Question'

export class NotebookIndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    excludeArchived: schema.boolean.optional(),
  })
}

export class NotebookShowValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
  })
}

export class NotebookIndexErrosValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    page: schema.number(),
    limit: schema.number(),
  })
}

export class NotebookStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string({}),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
  }
}

export class NotebookQuestionStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    notebookId: schema.number([rules.exists({ table: Notebook.table, column: 'id' })]),
    questionId: schema.number([rules.exists({ table: Question.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'questionId.required': 'Uma questão é necessária.',
    'questionId.exists': 'Essa questão não existe.',
    'notebookId.required': 'Um caderno é necessário.',
    'notebookId.exists': 'Esse caderno não existe.',
  }
}

export class NotebookQuestionDestroyValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    notebookId: schema.number([rules.exists({ table: Notebook.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'notebookId.required': 'Um caderno é necessário.',
    'notebookId.exists': 'Esse caderno não existe.',
  }
}

export class NotebookQuestionResponseValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    notebookId: schema.number([rules.exists({ table: Notebook.table, column: 'id' })]),
    questionId: schema.number([rules.exists({ table: Question.table, column: 'id' })]),
    answer: schema.boolean(),
  })

  public messages: CustomMessages = {
    'questionId.required': 'Uma questão é necessária.',
    'questionId.exists': 'Essa questão não existe.',
    'notebookId.required': 'Um caderno é necessário.',
    'notebookId.exists': 'Esse caderno não existe.',
    'answer.required': 'A resposta é obrigatório.',
  }
}
