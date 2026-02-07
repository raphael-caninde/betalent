import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import OrderImage from 'App/Models/OrderImage'

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    treatedLink: schema.string([
      rules.uniqueImage({
        table: OrderImage.table,
        column: 'treated_link',
        caseInsensitive: true,
        customFieldPath: ['params', 'orderId'],
        customFieldPrefix: 'order',
      }),
    ]),
  })

  public messages: CustomMessages = {}
}
