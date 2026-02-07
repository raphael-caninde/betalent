import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Class from 'App/Models/Class'

export class PopupPaginateValidator {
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

export class PopupStoreValidator {
  constructor(protected ctx: HttpContextContract) {}
  public schema = schema.create({
    desktopPicture: schema.file.optional(),
    mobilePicture: schema.file.optional(),
    accessTime: schema.number.optional(),
    link: schema.string(),
    classId: schema.number([rules.exists({ table: Class.table, column: 'id' })]),
    forPaidClasses: schema.boolean(),
    onOpen: schema.boolean.optional(),
    onClose: schema.boolean.optional(),
    delay: schema.number.optional(),
    startAt: schema.date.optional({ format: 'yyyy-MM-dd' }),
    endAt: schema.date.optional({ format: 'yyyy-MM-dd' }),
  })
  public messages: CustomMessages = {
    'accessTime.required': 'O tempo de acesso é obrigatório.',
    'link.required': 'O link é obrigatório.',
    'classId.required': 'Uma turma é necessário.',
    'classId.exists': 'Essa turma não existe.',
  }
}
