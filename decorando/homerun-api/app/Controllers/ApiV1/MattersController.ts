import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Matter from 'App/Models/Matter'
import {
  CreateMatterValidator,
  FilterMatterValidator,
  UpdateMatterValidator,
} from 'App/Validators/matters/MatterValidator'
import ReorderMatter from 'App/Jobs/ReorderMatter/ReorderMatter'
import Bull from '@ioc:Rocketseat/Bull'
import Question from 'App/Models/Question'
export default class MattersController {
  public async index({ response, request }: HttpContextContract) {
    const { limit, page, disciplineId, search } = await request.validate(FilterMatterValidator)

    const matters = await Matter.query()
      .where('discipline_id', disciplineId!)
      .if(search, (builder) => builder.andWhereILike('name', `%${search!}%`))
      .orderBy([
        {
          column: 'discipline_id',
          order: 'asc',
        },
        {
          column: 'position',
          order: 'asc',
        },
      ])
      .paginate(page, limit)

    const totalQuestionsEachMatter = await Question.query()
      .select('matters.id as matterId')
      .count('*', 'total')
      .innerJoin('question_sub_matters', 'question_sub_matters.question_id', 'questions.id')
      .innerJoin('sub_matters', 'sub_matters.id', 'question_sub_matters.sub_matter_id')
      .innerJoin('matters', 'matters.id', 'sub_matters.matter_id')
      .where('matters.discipline_id', disciplineId!)
      .groupBy('matters.id')

    const mattersJson = matters.toJSON()

    mattersJson.data = mattersJson.data.map((matter) => {
      const totalQuestionsMap = totalQuestionsEachMatter.map((item) => item.$extras)
      const totalFound = totalQuestionsMap.find((total) => {
        return total.matterId === matter.id
      })
      return {
        ...matter.toJSON(),
        total: totalFound?.total,
      }
    })

    return response.ok(mattersJson)
  }

  public async store({ response, request }: HttpContextContract) {
    const payload = await request.validate(CreateMatterValidator)
    const position = await Matter.query()
      .where('disciplineId', payload.disciplineId)
      .count('*', 'total')
      .first()

    const matter = await Matter.create({ ...payload, position: position?.$extras.total + 1 })
    return response.ok(matter)
  }

  public async show({ response, request }: HttpContextContract) {
    const matter = await Matter.findOrFail(request.params().id)

    return response.ok(matter)
  }

  public async update({ response, request }: HttpContextContract) {
    const payload = await request.validate(UpdateMatterValidator)

    const matter = await Matter.findOrFail(request.params().id)

    if (matter.disciplineId !== payload.disciplineId) {
      Bull.add(new ReorderMatter().key, {
        matterId: matter.disciplineId,
        position: matter.position,
      })

      const lastPosition = await Matter.query()
        .where('discipline_id', payload.disciplineId)
        .orderBy('position', 'desc')
        .first()

      payload['position'] = lastPosition ? lastPosition.position + 1 : 1
    }

    await matter.merge(payload).save()

    return response.ok(matter)
  }

  public async destroy({ response, request }: HttpContextContract) {
    const matter = await Matter.findOrFail(request.params().id)

    Bull.add(new ReorderMatter().key, {
      disciplineId: matter.disciplineId,
      position: matter.position,
    })

    await matter.delete()

    response.noContent()
  }
}
