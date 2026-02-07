import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Module from 'App/Models/Module'

export class ModuleDuplicateValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    moduleId: schema.number([rules.exists({ table: Module.table, column: 'id' })]),
  })

  public messages: CustomMessages = {
    'moduleId.required': 'Um modulo é necessário.',
    'moduleId.exists': 'Esse modulo não existe.',
  }
}
