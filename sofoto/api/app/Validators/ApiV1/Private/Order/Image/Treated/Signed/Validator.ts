import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Image from 'App/Models/Image'

export default class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    fileName: schema.string([
      rules.uniqueImage({
        table: Image.table,
        column: 'preview_link',
        caseInsensitive: true,
        customFieldPath: ['params', 'orderId'],
        customFieldPrefix: 'order',
      }),
    ]),
  })

  public messages: CustomMessages = {}
}
