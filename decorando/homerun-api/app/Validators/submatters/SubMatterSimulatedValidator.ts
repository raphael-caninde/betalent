import { schema, CustomMessages, rules } from '@ioc:Adonis/Core/Validator'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Discipline from 'App/Models/Discipline'
import Filter from 'App/Models/Filter'
import Matter from 'App/Models/Matter'
import MockExam from 'App/Models/MockExam'
import SubMatter from 'App/Models/SubMatter'

export class QuestionSubMatterValidator {
  constructor(protected ctx: HttpContextContract) {}

  public schema = schema.create({
    submatterIds: schema.string.optional([rules.exists({ table: SubMatter.table, column: 'id' })]),
    search: schema.string.optional(),
    mockId: schema.number.optional([rules.exists({ table: MockExam.table, column: 'id' })]),
    limit: schema.number.optional(),
    page: schema.number.optional(),
    yearIds: schema.string.optional([rules.exists({ table: Filter.table, column: 'id' })]),
    positionIds: schema.string.optional([rules.exists({ table: Filter.table, column: 'id' })]),
    juryIds: schema.string.optional([rules.exists({ table: Filter.table, column: 'id' })]),
    institutionIds: schema.string.optional([rules.exists({ table: Filter.table, column: 'id' })]),
    articleIds: schema.string.optional([rules.exists({ table: Filter.table, column: 'id' })]),
    matterIds: schema.string.optional([rules.exists({ table: Matter.table, column: 'id' })]),
    disciplineIds: schema.string.optional([
      rules.exists({ table: Discipline.table, column: 'id' }),
    ]),
  })

  public messages: CustomMessages = {
    'submatterId.required': 'Um subassunto é necessário.',
    'submatterId.exists': 'Esse subassunto não existe.',
  }
}
