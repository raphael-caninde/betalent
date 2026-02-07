import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Discipline from 'App/Models/Discipline'
import Matter from 'App/Models/Matter'
import SubMatter from 'App/Models/SubMatter'
import { FilterDisciplineValidator } from 'App/Validators/disciplines/DisciplineValidator'

export default class TagsController {
  public async index({ response, request }: HttpContextContract) {
    const { limit, page, search } = await request.validate(FilterDisciplineValidator)

    const disciplines = await Discipline.query()
      .select('id', 'name')
      .preload('matters', (matterQuery) => {
        matterQuery
          .select('id', 'name')
          .preload('submatters', (submatterQuery) => {
            submatterQuery
              .select('id', 'name')
              .orderBy('id')
              .withCount('question', (questionQuery) => {
                questionQuery.as('questionCount')
              })
          })
          .orderBy('id')
      })
      .orderBy('name')
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .paginate(page, limit)

    // return response.ok(disciplines)

    const disciplinesWithCountValues = disciplines
      .toJSON()
      ['data'].map((discipline: Discipline) => {
        let disciplineQuestionCount = 0

        const matters = discipline.matters.map((matter: Matter) => {
          let matterQuestionCount = 0
          matter.submatters.forEach((submatter: SubMatter) => {
            matterQuestionCount += submatter.$extras.questionCount
            disciplineQuestionCount += submatter.$extras.questionCount
          })
          return {
            ...matter.serialize(),
            questionCount: matterQuestionCount,
          }
        })

        return {
          ...discipline.serialize(),
          questionCount: disciplineQuestionCount,
          matters: matters,
        }
      })

    return response.ok({
      meta: disciplines.getMeta(),
      data: disciplinesWithCountValues,
    })
  }
}
