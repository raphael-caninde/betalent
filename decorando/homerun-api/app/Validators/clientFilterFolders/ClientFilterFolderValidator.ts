import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import ClientFilterFolder from 'App/Models/ClientFilterFolder'
import ClientFilter from 'App/Models/ClientFilter'

export class ClientFilterFolderStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
  })

  public messages: CustomMessages = {
    'name.required': 'Um nome é obrigatório!',
  }
}

export class ClientFilterFolderRelateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    clientFilterId: schema.number([rules.exists({ table: ClientFilter.table, column: 'id' })]),
    folderId: schema.number([rules.exists({ table: ClientFilterFolder.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'clientFilterId.required': 'Um filtro de cliente é obrigatório!',
    'folderId.required': 'Uma pasta é obrigatória!',
    'clientFilterId.exists': 'Este filtro de cliente não existe!',
    'folderId.exists': 'Esta pasta não existe!',
  }
}
