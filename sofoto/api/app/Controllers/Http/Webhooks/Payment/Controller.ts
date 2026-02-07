import Encryption from '@ioc:Adonis/Core/Encryption'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'

import PaymentReceived from 'App/Jobs/PaymentReceived/PaymentReceived'
import PaymentReceivedPhysical from 'App/Jobs/PaymentReceivedPhysical/PaymentReceivedPhysical'
import Order from 'App/Models/Order'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'
import StoreValidator from 'App/Validators/Webhooks/Payment/Validator'

export default class Controller {
  public async store({ request, response }: HttpContextContract) {
    const { data, txid } = await request.validate(StoreValidator)
    const id = txid || data?.id

    if (!id) {
      return response.badRequest({ message: 'Transaction ID is required' })
    }

    const order = await Order.query()
      .where('transactionId', id)
      .preload('team', (query) => {
        query.preload('teamGateway', (tgquery) => {
          tgquery.preload('gateway')
        })
      })
      .first()

    if (!order) {
      return response.ok({
        message: 'order not found',
      })
    }

    const payment = PaymentFactory.createPayment(
      order.team.teamGateway.gateway.slug,
      Encryption.decrypt(order.team.teamGateway.gatewayData)!
    )

    if (order.type === 'images') {
      Bull.add(new PaymentReceived().key, { transactionId: id, payment })
    }

    if (order.type === 'physical') {
      Bull.add(new PaymentReceivedPhysical().key, { transactionId: id, payment })
    }

    return response.ok({})
  }
}
