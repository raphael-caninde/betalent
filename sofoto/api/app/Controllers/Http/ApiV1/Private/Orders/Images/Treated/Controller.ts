import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import OrderImage from 'App/Models/OrderImage'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Order/Image/Treated/Validator'
import { ImageIdParamsValidator, OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response }: HttpContextContract) {
    const { treatedLink } = await request.validate(StoreValidator)

    const {
      params: { imageId },
    } = await request.validate(ImageIdParamsValidator)
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)

    // TODO: validate if image exists in s3

    const orderImage = await OrderImage.query()
      .where('imageId', imageId)
      .where('orderId', orderId)
      .firstOrNotFound()

    await orderImage
      .merge({
        treatedLink,
      })
      .save()

    return response.created()
  }
}
