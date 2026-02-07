import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Matter from 'App/Models/Matter'
import { FilterMatterValidatorV2 } from 'App/Validators/matters/v2/MatterValidator'

export default class MattersController {
  public async index({ response, request }: HttpContextContract) {
    const {
      limit,
      page,
      search,
      params: { disciplineId },
    } = await request.validate(FilterMatterValidatorV2)

    const matter = await Matter.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .where('discipline_id', disciplineId)
      .paginate(page, limit)

    return response.ok(matter)
  }
}
