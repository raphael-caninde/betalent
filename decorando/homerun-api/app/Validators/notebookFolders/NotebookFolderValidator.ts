import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import NotebookFolder from 'App/Models/NotebookFolder'
import Notebook from 'App/Models/Notebook'

export class NotebookFolderStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
  })

  public messages: CustomMessages = {
    'name.required': 'Nome é obrigatório!',
  }
}

export class NotebookFolderCreateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    notebookName: schema.string(),
  })

  public messages: CustomMessages = {
    'notebookName.required': 'Nome do caderno é obrigatório!',
  }
}

export class NotebookFolderRelateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    notebookId: schema.number([rules.exists({ table: Notebook.table, column: 'id' })]),
    folderId: schema.number([rules.exists({ table: NotebookFolder.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'notebookId.required': 'Caderno é obrigatório!',
    'folderId.required': 'Pasta é obrigatório!',
    'notebookId.exists': 'Este caderno não existe!',
    'folderId.exists': 'Esta pasta não existe!',
  }
}
