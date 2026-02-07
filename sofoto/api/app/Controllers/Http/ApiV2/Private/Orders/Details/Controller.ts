import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Client from 'App/Models/Client'
import Order from 'App/Models/Order'

export default class Controller {
  public async index({ request, response, auth }: HttpContextContract) {
    const { orderId } = request.params()

    const user = auth.user as Client

    const order = await Order.query()
      .preload('orderImages')
      .if(orderId !== 'all', (builder) => builder.where('id', orderId))
      .firstOrNotFound()

    if (order.clientId !== user.id && !user.superUser) {
      return response.notFound({ message: 'Resource not found' })
    }

    for await (const image of order.orderImages) {
      image.treatedLink = image.treatedLink
        ? await (Drive.use('treated') as S3Driver).getSignedUrl(image.treatedLink)
        : null
    }

    return response.ok(order)
  }
}
