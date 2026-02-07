import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import Client from 'App/Models/Client'
import ClientCart from 'App/Models/ClientCart'
import Product from 'App/Models/Product'
import { UploadProductImage } from 'App/Utils/ClientCartControl'

export default class Controller {
  public async store({ auth, response }: HttpContextContract) {
    const user = auth.user as Client

    const clientCart = await ClientCart.query()
      .where('client_id', user.id)
      .whereNull('orderId')
      .firstOrNotFound()
    const cartItems = JSON.parse(JSON.stringify(clientCart.items))

    const products = await Product.query().whereIn(
      'id',
      cartItems.physical.map((item: { productId: number }) => item.productId)
    )

    const order = await user.related('orders').create({
      status: 'pending',
      teamId: 2,
      value: cartItems.physical.reduce((acc: number, item) => {
        const prodt = products.find((prod) => prod.id === item.productId)

        return acc + (prodt ? Number(prodt.price) : 0)
      }, 0),
      type: 'physical',
    })

    const productsFormatted: Array<{
      productId: number
      imageId: number | null
      imageUrl: string | null
      imageName: string | null
      imageTakenAt: DateTime | null
      type: 'bought_image' | 'personal_image'
    }> = []

    for await (const product of cartItems.physical) {
      const manualImageData = product.productManualImage
        ? await UploadProductImage(product.productManualImage, order.id)
        : null

      productsFormatted.push({
        productId: product.productId,
        imageId: product.productImageId || null,
        imageUrl: manualImageData?.imageUrl || null,
        imageTakenAt: manualImageData?.imageTakenAt
          ? DateTime.fromSeconds(manualImageData.imageTakenAt)
          : DateTime.now(),
        imageName: manualImageData?.imageName || null,
        type: product.productImageId ? 'bought_image' : 'personal_image',
      })
    }

    await order.related('orderProducts').fetchOrCreateMany(productsFormatted)
    await clientCart.delete()

    return response.ok({ orderId: order.id })
  }
}
