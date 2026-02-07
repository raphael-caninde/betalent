import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Discipline from 'App/Models/Discipline'
import {
  CreateDisciplineValidator,
  FilterDisciplineValidator,
  UpdateDisciplineValidator,
} from 'App/Validators/disciplines/DisciplineValidator'
import ReorderDiscipline from 'App/Jobs/ReorderDiscipline/ReorderDiscipline'
import Bull from '@ioc:Rocketseat/Bull'

export default class DisciplinesController {
  public async index({ response, request }: HttpContextContract) {
    const { limit, page, search } = await request.validate(FilterDisciplineValidator)

    const disciplines = await Discipline.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .paginate(page, limit)
    return response.ok(disciplines)
  }

  public async store({ response, request }: HttpContextContract) {
    const payload = await request.validate(CreateDisciplineValidator)
    const position = await Discipline.query().count('*', 'total').first()

    const discipline = await Discipline.create({
      ...payload,
      position: position?.$extras.total + 1,
    })

    return response.created(discipline)
  }

  public async show({ response, request }: HttpContextContract) {
    const discipline = await Discipline.findOrFail(request.params().id)

    return response.ok(discipline)
  }

  public async update({ response, request }: HttpContextContract) {
    const payload = await request.validate(UpdateDisciplineValidator)

    const discipline = await Discipline.findOrFail(request.params().id)

    await discipline.merge(payload).save()

    return response.ok(discipline)
  }

  public async destroy({ response, request }: HttpContextContract) {
    const discipline = await Discipline.findOrFail(request.params().id)

    Bull.add(new ReorderDiscipline().key, {
      position: discipline.position,
    })

    await discipline.delete()

    response.noContent()
  }
}
