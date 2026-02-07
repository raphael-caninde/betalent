import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import OrderProduct from 'App/Models/OrderProduct'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Orders/Products/Image/Validator'

export default class Controller {
  public async store({ request, response }: HttpContextContract) {
    const {
      productId,
      params: { orderId },
    } = await request.validate(IndexValidator)

    const orderProduct = await OrderProduct.query()
      .where({
        orderId,
        productId,
      })
      .firstOrNotFound()

    return response.ok({
      imageUrl: orderProduct.imageUrl
        ? await (Drive.use('treated') as S3Driver).getSignedUrl(orderProduct.imageUrl as string)
        : await (Drive.use('preview') as S3Driver).getSignedUrl(
            orderProduct.image.previewLink as string
          ),
    })
  }
}
