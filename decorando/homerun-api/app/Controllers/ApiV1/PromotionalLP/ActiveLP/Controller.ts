import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import PromotionalLandingPage from 'App/Models/PromotionalLandingPage'
export default class Controller {
  public async index({ response }: HttpContextContract) {
    const activeLP = await PromotionalLandingPage.query()
      .preload('class')
      .where('isActive', true)
      .first()

    return response.ok(activeLP)
  }
}
