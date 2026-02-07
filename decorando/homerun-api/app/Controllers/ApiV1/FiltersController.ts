import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Filter from 'App/Models/Filter'
import {
  FilterPaginateValidator,
  FilterStoreValidator,
} from 'App/Validators/filters/FilterValidator'

export default class FiltersController {
  public async index({ response, request }: HttpContextContract) {
    const { page, limit, type, search } = await request.validate(FilterPaginateValidator)
    const filters = await Filter.query()
      .preload('type', (filterBuilder) => {
        return filterBuilder.select('id', 'name')
      })
      .whereHas('type', (builder) => {
        builder.where('name', type)
      })
      .if(search, (builder) => builder.andWhereILike('name', `%${search!}%`))
      .orderBy('name', 'desc')
      .paginate(page, limit)

    return response.ok(filters)
  }

  public async store({ response, request }: HttpContextContract) {
    const payload = await request.validate(FilterStoreValidator)

    const filter = await Filter.create(payload)

    return response.ok(filter)
  }

  public async show({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const filter = await Filter.findOrFail(id)
    return response.ok(filter)
  }

  public async update({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const payload = await request.validate(FilterStoreValidator)

    const filter = await Filter.findOrFail(id)

    filter.merge(payload).save()

    return response.ok(filter)
  }

  public async destroy({ response, request }: HttpContextContract) {
    const { id } = request.params()

    await Filter.query().where('id', id).delete()
    return response.noContent()
  }
}
