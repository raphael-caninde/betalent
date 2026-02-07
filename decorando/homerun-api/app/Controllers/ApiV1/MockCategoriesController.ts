import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import MockCategories from 'App/Models/MockCategories'
import {
  MockCategoryPaginateValidator,
  MockCategoryStoreValidator,
} from 'App/Validators/mocks/MockCategoryValidator'

export default class MockCategoriesController {
  public async index({ response, request }: HttpContextContract) {
    const { page, limit, search } = await request.validate(MockCategoryPaginateValidator)

    const mockCategories = await MockCategories.query()
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .paginate(page, limit)

    return response.ok(mockCategories)
  }

  public async store({ response, request }: HttpContextContract) {
    const payload = await request.validate(MockCategoryStoreValidator)

    const mockCategory = await MockCategories.create(payload)

    return response.ok(mockCategory)
  }

  public async show({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const mockCategory = await MockCategories.query().where('id', id).firstOrNotFound()

    return response.ok(mockCategory)
  }

  public async update({ response, request }: HttpContextContract) {
    const { id } = request.params()
    const payload = await request.validate(MockCategoryStoreValidator)

    const mockCategory = await MockCategories.query().where('id', id).firstOrNotFound()

    await mockCategory.merge(payload).save()

    return response.ok(mockCategory)
  }

  public async destroy({ response, request }: HttpContextContract) {
    const { id } = request.params()

    const mockCategory = await MockCategories.query().where('id', id).firstOrNotFound()

    await mockCategory.delete()

    return response.noContent()
  }
}
