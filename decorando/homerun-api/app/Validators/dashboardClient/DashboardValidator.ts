import { schema, CustomMessages } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

export class DashboardValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    dateInterval: schema.enum.optional(['today', 'oneDay', 'week', 'halfMonth', 'month', 'all']),
    lastResolutions: schema.number.optional(),
    disciplineIds: schema.string.optional(),
    matterIds: schema.string.optional(),
    subMatterIds: schema.string.optional(),
    yearIds: schema.string.optional(),
    positionIds: schema.string.optional(),
    juryIds: schema.string.optional(),
    institutionIds: schema.string.optional(),
    articleIds: schema.string.optional(),
  })

  public messages: CustomMessages = {}
}
