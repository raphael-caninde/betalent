import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Pricing from 'App/Models/Pricing'
import { PriceIndex } from 'App/Validators/ApiV2/Public/Teams/Events/Images/Validator'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const { slug } = await request.validate(PriceIndex)

    const prices = await Pricing.query()
      .preload('team', (builder) => builder.where('slug', slug))
      .firstOrNotFound()

    return response.ok(prices)
  }
}
