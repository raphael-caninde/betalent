import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'

import OrderImage from 'App/Models/OrderImage'
import Product from 'App/Models/Product'
import { ShowValidator } from 'App/Validators/ApiV2/Public/Products/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { perPage = 10, page = 1 } = await request.validate(PaginatorValidator)

    const products = await Product.query().preload('subType').paginate(page, Number(perPage))

    return response.ok({
      data: products.all(),
      meta: products.getMeta(),
    })
  }

  public async show({ request, response }: HttpContextContract) {
    const { slug } = request.params()
    const { orderId, clientId } = await request.validate(ShowValidator)

    try {
      const product = await Product.query().where('slug', slug).firstOrNotFound()

      let orderImages: OrderImage[] = []

      if (orderId && clientId) {
        orderImages = await OrderImage.query()
          .if(orderId !== 'all', (builder) => builder.where('orderId', orderId))
          .whereIn('id', (builder) => {
            builder
              .select(Database.raw('MIN(id)'))
              .from('order_images')
              .whereHas('order', (builder) =>
                builder
                  .where('clientId', clientId)
                  .whereIn('status', ['awaiting_payment', 'delivered', 'paid', 'dispatched'])
              )
              .if(orderId !== 'all', (builder) => builder.where('orderId', orderId))
              .groupBy('image_id')
          })
          .whereHas('order', (builder) =>
            builder
              .where('clientId', clientId)
              .whereIn('status', ['awaiting_payment', 'delivered', 'paid', 'dispatched'])
          )
          .preload('image')
      }
      const productSizes = await Product.query()
        .where('subTypeId', product.subTypeId)
        .orderBy('size', 'desc')

      return response.ok({
        data: {
          product,
          orderImages: orderImages.map((orderImage) => ({
            imageId: orderImage.imageId,
            preview: orderImage.image.previewLink,
          })),
          productSizes,
        },
      })
    } catch (error) {
      throw new Error(error)
    }
  }
}
