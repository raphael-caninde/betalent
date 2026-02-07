import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import SubMatter from 'App/Models/SubMatter'
import { FilterSubMatterValidatorV2 } from 'App/Validators/submatters/v2/SubMatterValidator'

export default class SubMattersController {
  public async index({ response, request }: HttpContextContract) {
    const {
      limit,
      page,
      search,
      params: { matterId },
    } = await request.validate(FilterSubMatterValidatorV2)

    const subMatters = await SubMatter.query()
      .if(search, (builder) => builder.whereILike('name', `%${search}%`))
      .where('matterId', matterId)
      .paginate(page, limit)

    return response.ok(subMatters)
  }
}
