import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class QuestionReportValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    startDate: schema.date.optional(),
    endDate: schema.date.optional(),
  })

  public messages: CustomMessages = {}
}
