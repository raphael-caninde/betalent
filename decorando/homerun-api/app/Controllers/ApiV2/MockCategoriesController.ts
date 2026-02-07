import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import MockCategories from 'App/Models/MockCategories'
import { validateAppAccess } from 'App/utils/AppAccessControl'
import { MockCategorySearchValidator } from 'App/Validators/mocks/MockCategoryValidator'
import { DateTime } from 'luxon'

export default class MockCategoriesController {
  public async index({ response, request, auth }: HttpContextContract) {
    const user = auth.user as Client
    const { search } = await request.validate(MockCategorySearchValidator)

    const hasAccess = await validateAppAccess(user, request, response)
    if (!hasAccess) return

    const mockCategories = await MockCategories.query()
      .select('id', 'name', 'createdAt')
      .if(search, (builder) => builder.whereILike('name', `%${search!}%`))
      .preload('mock', (builder) => {
        builder.withCount('questions')
      })
      .whereHas('mock', (builderClasses) => {
        builderClasses.whereHas('classes', (builderClasses) => {
          builderClasses.whereHas('clients', (builderClients) => {
            builderClients
              .where('expirationDate', '>=', DateTime.now().toJSDate())
              .where('isCanceled', 0)
              .where('client_id', user.id)
          })
        })
      })
      .orWhere('isFree', 1)
      .preload('rating')

    const result = mockCategories.map((category) => {
      const questionCount = category.mock.reduce(
        (sum, exam) => sum + exam.$extras.questions_count,
        0
      )

      const ratingAvg =
        category.rating.reduce((sum, rating) => sum + rating.rating, 0) / category.rating.length

      return {
        id: category.id,
        name: category.name,
        createdAt: category.createdAt,
        questionCount: questionCount,
        rating: ratingAvg || 0,
      }
    })

    return response.ok({
      items: result,
    })
  }
}
