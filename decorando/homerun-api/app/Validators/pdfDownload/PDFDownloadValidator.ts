import { schema } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class PDFDownloadValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    pdf: schema.string(),
    fileId: schema.number(),
  })
}
