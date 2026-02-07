import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { CustomMessages, rules, schema } from '@ioc:Adonis/Core/Validator'

import Client from 'App/Models/Client'
import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import Product from 'App/Models/Product'
import Team from 'App/Models/Team'

export class IndexValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    clientId: schema.number([rules.exists({ table: Client.table, column: 'id' })]),
  })

  public messages: CustomMessages = {}
}

export class StoreValidator {
  constructor(protected ctx: HttpContextContract) {}

  /*
   * Define schema to validate the "shape", "type", "formatting" and "integrity" of data.
   *
   * For example:
   * 1. The username must be of data type string. But then also, it should
   *    not contain special characters or numbers.
   *    ```
   *     schema.string({}, [ rules.alpha() ])
   *    ```
   *
   * 2. The email must be of data type string, formatted as a valid
   *    email. But also, not used by any other user.
   *    ```
   *     schema.string({}, [
   *       rules.email(),
   *       rules.unique({ table: 'users', column: 'email' }),
   *     ])
   *    ```
   */
  public schema = schema.create({
    clientId: schema.number.optional([rules.exists({ table: Client.table, column: 'id' })]),
    item: schema.object().members({
      id: schema.string.optional(),
      type: schema.enum.optional(['combo', 'image']),
      value: schema.number.optional(),
      groupId: schema.string.optional([rules.exists({ table: Image.table, column: 'group' })]),
      eventImages: schema.object.optional().members({
        eventId: schema.number([rules.exists({ table: Event.table, column: 'id' })]),
        imagesId: schema
          .array()
          .members(schema.number([rules.exists({ table: Image.table, column: 'id' })])),
      }),
      productId: schema.number.optional([rules.exists({ table: Product.table, column: 'id' })]),
      productManualImage: schema.string.optional(),
      productImageId: schema.number.optional([rules.exists({ table: Image.table, column: 'id' })]),
    }),
    itemType: schema.enum(['image', 'physical', 'digital']),
    teamSlug: schema.string.optional([rules.exists({ table: Team.table, column: 'slug' })]),
    action: schema.enum(['insert', 'update', 'delete']),
    overwrite: schema.boolean.optional(),
  })

  /**
   * Custom messages for validation failures. You can make use of dot notation `(.)`
   * for targeting nested fields and array expressions `(*)` for targeting all
   * children of an array. For example:
   *
   * {
   *   'profile.username.required': 'Username is required',
   *   'scores.*.number': 'Define scores as valid numbers'
   * }
   *
   */
  public messages: CustomMessages = {}
}
