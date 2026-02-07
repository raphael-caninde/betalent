import Encryption from '@ioc:Adonis/Core/Encryption'
import Bull, { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import { DateTime } from 'luxon'

import Order from 'App/Models/Order'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'

import PaymentReceived from '../PaymentReceived/PaymentReceived'
import PaymentReceivedPhysical from '../PaymentReceivedPhysical/PaymentReceivedPhysical'
/*
|--------------------------------------------------------------------------
| Job setup
|--------------------------------------------------------------------------
|
| This is the basic setup for creating a job, but you can override
| some settings.
|
| You can get more details by looking at the bullmq documentation.
| https://docs.bullmq.io/
*/

export default class VerifyPayments implements JobContract {
  public key = 'VerifyPayments'

  public options: JobsOptions = {
    removeOnComplete: 100,
  }

  public async handle() {
    const orders = await Order.query()
      .whereNotNull('transactionId')
      .where('createdAt', '>=', DateTime.now().minus({ days: 2 }).toFormat('yyyy-MM-dd HH:mm:ss'))
      .whereIn('status', ['pending', 'awaiting_payment'])
      .preload('team', (query) => {
        query.preload('teamGateway', (tgquery) => {
          tgquery.preload('gateway', (gquery) => {
            gquery.where('slug', 'banco-inter')
          })
        })
      })

    for await (const order of orders) {
      if (!order.team.teamGateway.gateway) {
        continue
      }
      const payment = PaymentFactory.createPayment(
        order.team.teamGateway.gateway.slug,
        Encryption.decrypt(order.team.teamGateway.gatewayData)!
      )

      if (!payment) {
        continue
      }

      if (order.type === 'images') {
        Bull.add(new PaymentReceived().key, { transactionId: order.transactionId, payment })
      }

      if (order.type === 'physical') {
        Bull.add(new PaymentReceivedPhysical().key, { transactionId: order.transactionId, payment })
      }
    }

    return orders.length
  }
}
