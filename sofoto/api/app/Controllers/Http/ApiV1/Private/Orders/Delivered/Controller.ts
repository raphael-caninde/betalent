import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'

import OrderDeliveredEmail from 'App/Jobs/OrderDeliveredEmail/OrderDeliveredEmail'
import WhatsAppOrder from 'App/Jobs/WhatsAppOrder/WhatsAppOrder'
import Order from 'App/Models/Order'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Orders/Delivered/Validator'
import { OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async store({ request, response }: HttpContextContract) {
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)

    const { tracking } = await request.validate(StoreValidator)

    const order = await Order.query().preload('client').where('id', orderId).firstOrNotFound()

    if (order.type === 'physical' && order.status !== 'dispatched') {
      await order.merge({ status: 'dispatched', trackingLink: tracking }).save()

      Bull.add(new WhatsAppOrder().key, { orderId })

      return response.created(order)
    }

    await order.merge({ status: 'delivered' }).save()

    Bull.add(new OrderDeliveredEmail().key, {
      email: order.client.email,
      orderNumber: order.transactionId,
      type: order.type,
    })

    Bull.add(new WhatsAppOrder().key, { orderId })

    return response.created(order)
  }
}
