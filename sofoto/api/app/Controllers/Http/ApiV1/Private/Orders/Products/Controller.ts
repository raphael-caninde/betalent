import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Order from 'App/Models/Order'
import { OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)

    const order = await Order.query()
      .where('id', orderId)
      .preload('orderProducts', (builder) => builder.preload('image').preload('product'))
      .firstOrNotFound()

    let productsList: Array<{
      orderId: number
      productName: string
      imageUrl: string
    }> = []

    for await (const product of order.orderProducts) {
      const newItem = {
        productId: product.productId,
        orderId: product.orderId,
        productName: product.product.name as string,
        productSize: product.product.size ? product.product.size : '',
        imageName: product.imageName ? product.imageName : product.image.code,
        imageDate: product.imageTakenAt ? product.imageTakenAt : product.image.takenAt,
        downloadUrl: product.imageUrl
          ? await (Drive.use('treated') as S3Driver).getSignedUrl(product.imageUrl as string)
          : await (Drive.use('preview') as S3Driver).getSignedUrl(
              product.image.previewLink as string
            ),
        imageUrl: product.imageUrl
          ? await (Drive.use('treated') as S3Driver).getSignedUrl(product.imageUrl as string)
          : await (Drive.use('preview') as S3Driver).getSignedUrl(
              product.image.previewLink as string
            ),
      }

      productsList.push(newItem)
    }

    return response.ok({ type: order.type, productsList, trackingLink: order.trackingLink })
  }
}
