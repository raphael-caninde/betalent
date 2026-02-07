import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export default class QuestionClientValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    disciplineIds: schema.string.optional(),
    matterIds: schema.string.optional(),
    subMatterIds: schema.string.optional(),
    yearIds: schema.string.optional(),
    positionIds: schema.string.optional(),
    juryIds: schema.string.optional(),
    institutionIds: schema.string.optional(),
    articleIds: schema.string.optional(),
    questionStatus: schema.number.optional(),
    limit: schema.number.optional(),
    questionComment: schema.number.optional(),
    noOrder: schema.boolean.optional(),
    search: schema.string.optional(),
    seed: schema.string.optional(),
  })

  public messages: CustomMessages = {}
}
