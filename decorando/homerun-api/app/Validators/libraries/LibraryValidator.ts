import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class LibraryPaginateValidator {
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

export class LibraryStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    name: schema.string(),
    search: schema.string.optional(),
    pdfFiles: schema
      .array()
      .members(
        schema
          .object()
          .members({ name: schema.string(), file: schema.string(), deleted: schema.boolean() })
      ),
  })

  public messages: CustomMessages = {
    'name.required': 'O nome é obrigatório.',
  }
}

export class LibraryFileTemporaryStoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    pdf: schema.array().members(schema.file()),
  })

  public messages: CustomMessages = {
    'pdf.required': 'O PDF é obrigatório.',
  }
}
