import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import { OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)

    const images = await Image.query()
      .select('id', 'code')
      .whereHas('orders', (builder) => {
        builder.where('orders.id', orderId)
      })

    return response.ok(images)
  }
}
