import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Order from 'App/Models/Order'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Order/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { ClientIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { page = 1, perPage = 10, search } = await request.validate(PaginatorValidator)
    const { status } = await request.validate(IndexValidator)
    const {
      params: { clientId },
    } = await request.validate(ClientIdParamsValidator)

    const orders = await Order.query()
      .preload('client')
      .preload('orderImages')
      .preload('images', (builder) => builder.preload('event'))
      .whereHas('client', (builder) => builder.where('id', clientId))
      .if(status !== 'all', (builder) => builder.where('status', status!))
      .if(search, (builder) => builder.whereLike('status', search!))
      .paginate(page, Number(perPage))

    return response.ok({
      data: orders.all().map((order) => ({
        id: order.id,
        status: order.status,
        value: order.value,
        paymentMethod: order.paymentMethod,
        transactionId: order.transactionId,
        client: order.client,
        images: order.images,
        readyToDeliver:
          order.orderImages.filter((image) => !image.treatedLink).length === 0 &&
          order.status === 'paid',
        events: [
          ...new Set(
            order.images.map(
              (image) => `${image.event.title} - ${image.event.occurredAt.toFormat('dd/MM/yyyy')}`
            )
          ),
        ],
      })),
      meta: orders.getMeta(),
    })
  }
}
