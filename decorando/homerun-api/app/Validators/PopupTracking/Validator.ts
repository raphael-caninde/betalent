import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Popup from 'App/Models/Popup'

export class StorePopupValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    popupId: schema.number([
      rules.exists({
        table: Popup.table,
        column: 'id',
      }),
    ]),
  })

  public messages: CustomMessages = {}
}
