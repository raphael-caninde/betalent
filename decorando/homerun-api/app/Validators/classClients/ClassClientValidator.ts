import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Module from 'App/Models/Module'

export default class ClassClientValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    moduleId: schema.number([rules.exists({ table: Module.table, column: 'id' })]),
    isFavorite: schema.boolean(),
  })

  public messages: CustomMessages = {}
}
