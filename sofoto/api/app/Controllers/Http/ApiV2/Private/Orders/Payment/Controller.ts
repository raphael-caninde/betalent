import Encryption from '@ioc:Adonis/Core/Encryption'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import Client from 'App/Models/Client'
import Order from 'App/Models/Order'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'
import { OrderIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, auth }: HttpContextContract) {
    const {
      params: { orderId },
    } = await request.validate(OrderIdParamsValidator)

    const user = auth.user as Client
    const order = await Order.query()
      .where('id', orderId)
      .where('clientId', user.id)
      .preload('team', (query) => {
        query.preload('teamGateway', (tgquery) => {
          tgquery.preload('gateway')
        })
      })
      .firstOrNotFound()
    const now = DateTime.now()
    const isQrCodeExpired = !order.qrCodeExpiresAt || now > order.qrCodeExpiresAt
    const isPaidOrDelivered = order.status === 'paid' || order.status === 'delivered'

    if ((!order.qrCode || isQrCodeExpired) && !isPaidOrDelivered) {
      const payment = PaymentFactory.createPayment(
        order.team.teamGateway.gateway.slug,
        Encryption.decrypt(order.team.teamGateway.gatewayData)!
      )

      if (!payment) {
        throw new Error('Payment method not found')
      }

      const newQrCode = await payment.getPixTransaction(order)

      order.qrCode = newQrCode
    }

    return response.ok({
      qrCode: order.qrCode,
      orderId: order.id,
      orderValue: order.value,
      orderDate: order.createdAt,
    })
  }
}
