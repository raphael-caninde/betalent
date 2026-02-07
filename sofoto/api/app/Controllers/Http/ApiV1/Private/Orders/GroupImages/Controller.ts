import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import Order from 'App/Models/Order'
import { OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)
    const order = await Order.query().preload('images').where('id', orderId).firstOrNotFound()

    const groups = [
      ...new Set(order.images.filter((image) => image.group !== null).map((image) => image.group!)),
    ]

    if (groups.length === 0) {
      return response.ok([])
    }

    const groupImages = await Image.query().whereIn('group', groups).orderBy('takenAt', 'desc')

    const imagesFormatted: Array<{
      id: number
      previewLink: string
      group: string
      takenAt: string
      code: string
      isInOrder: boolean
    }> = []

    const orderImageIds = new Set(order.images.map((img) => img.id))

    for await (const image of groupImages) {
      imagesFormatted.push({
        id: image.id,
        previewLink: image.previewLink,
        group: image.group!,
        takenAt: image.takenAt.toFormat('yyyy-MM-dd'),
        code: image.code,
        isInOrder: orderImageIds.has(image.id),
      })
    }

    return response.ok(imagesFormatted)
  }
}
