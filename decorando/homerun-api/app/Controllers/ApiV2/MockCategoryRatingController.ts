import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Client from 'App/Models/Client'
import MockCategoryClientRating from 'App/Models/MockCategoryClientRating'
import { MockCategoryRatingValidator } from 'App/Validators/mocks/MockCategoryRatingValidator'

export default class MockCategoryRatingController {
  public async index({ response, request }: HttpContextContract) {
    const { mockId } = request.params()

    const rating = await MockCategoryClientRating.query()
      .avg('rating as rating')
      .where('categoryId', mockId)
      .first()

    return response.ok({ rating: rating?.rating || 0 })
  }

  public async store({ response, request, auth }: HttpContextContract) {
    const { rating } = await request.validate(MockCategoryRatingValidator)
    const { mockId } = request.params()
    const user = auth.user as Client

    const categoryRating = await MockCategoryClientRating.updateOrCreate(
      {
        clientId: user.id,
        categoryId: mockId,
      },
      {
        rating: rating,
      }
    )

    return response.ok(categoryRating)
  }
}
