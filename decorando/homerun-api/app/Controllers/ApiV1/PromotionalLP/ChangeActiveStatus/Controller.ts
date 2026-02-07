import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import PromotionalLandingPage from 'App/Models/PromotionalLandingPage'

export default class Controller {
  public async store({ request, response }: HttpContextContract) {
    const { id } = request.params()
    const promotionalLandingPage = await PromotionalLandingPage.query()
      .where('id', id)
      .firstOrNotFound()

    await promotionalLandingPage
      .merge({
        isActive: !promotionalLandingPage.isActive,
      })
      .save()

    await promotionalLandingPage.refresh()

    if (promotionalLandingPage.isActive) {
      await PromotionalLandingPage.query().where('id', '<>', id).update({ isActive: false })
    }
    response.noContent()
  }
}
