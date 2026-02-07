import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class PopupTrackingFilterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    startDate: schema.date.optional(),
    endDate: schema.date.optional(),
    page: schema.number.optional(),
    limit: schema.number.optional(),
    popupId: schema.number.optional(),
  })

  public messages: CustomMessages = {}
}
