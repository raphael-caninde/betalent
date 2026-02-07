import { S3Driver } from '@bemobile-tech/drive-s3/build/src/Drivers/S3'
import Drive from '@ioc:Adonis/Core/Drive'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Client from 'App/Models/Client'
import Image from 'App/Models/Image'
import Order from 'App/Models/Order'
import { IndexValidator } from 'App/Validators/ApiV2/Private/Orders/Validator'
import { IdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, auth }: HttpContextContract) {
    const { page = 1, perPage = 10, status } = await request.validate(IndexValidator)
    const client = auth.user! as Client
    const statuses = {
      pending: ['pending', 'awaiting_payment'],
      delivered: ['delivered', 'paid', 'dispatched', 'refunded'],
    }

    const orders = await Order.query()
      .preload('orderImages', (builder) =>
        builder.preload('image', (builder) => builder.select('id', 'previewLink'))
      )
      .preload('orderProducts', (builder) => builder.preload('image').preload('product'))
      .where('client_id', client.id)
      .whereIn('status', statuses[status])
      .orderBy('createdAt', 'desc')
      .paginate(page, Number(perPage))

    for await (const order of orders) {
      for await (const image of order.orderImages) {
        image.treatedLink = image.treatedLink
          ? await (Drive.use('treated') as S3Driver).getSignedUrl(image.treatedLink)
          : null
      }

      for await (const product of order.orderProducts) {
        product.imageUrl = product.imageUrl
          ? await (Drive.use('treated') as S3Driver).getSignedUrl(product.imageUrl)
          : null
      }
    }

    return response.ok(orders)
  }

  public async show({ request, response }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    const order = await Order.query()
      .preload('cart')
      .preload('orderProducts', (builder) => builder.preload('image').preload('product'))
      .preload('orderImages')
      .where('id', id)
      .firstOrNotFound()

    for await (const image of order.orderImages) {
      image.treatedLink = image.treatedLink
        ? await (Drive.use('treated') as S3Driver).getSignedUrl(image.treatedLink)
        : null
    }

    if (order.cart) {
      const cartImages = order.cart.items['image']

      for await (const item of cartImages) {
        const image = await Image.query()
          .select('id', 'previewLink')
          .where('id', item.eventImages.imagesId[0])
          .firstOrNotFound()

        item.previewLink = await Drive.use('preview').getSignedUrl(image?.previewLink)
      }
    }

    for await (const product of order.orderProducts) {
      product.imageUrl = product.imageUrl
        ? await (Drive.use('treated') as S3Driver).getSignedUrl(product.imageUrl)
        : null
    }

    return response.ok(order)
  }
}
