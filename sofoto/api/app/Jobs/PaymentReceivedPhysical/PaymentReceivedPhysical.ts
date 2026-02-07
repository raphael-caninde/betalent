/* eslint-disable prettier/prettier */
import Encryption from '@ioc:Adonis/Core/Encryption'
import Env from '@ioc:Adonis/Core/Env'
import Bull, { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'
import axios from 'axios'
import { DateTime } from 'luxon'

import Order from 'App/Models/Order'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'
import WebSocket from 'App/Services/WebSocket'

import PaymentReceivedEmail from '../PaymentReceived/PaymentReceivedEmail'
import WhatsAppOrder from '../WhatsAppOrder/WhatsAppOrder'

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

export default class PaymentReceivedPhysical implements JobContract {
  public key = 'PaymentReceivedPhysical'

  public options: JobsOptions = {
    removeOnComplete: 10000,
  }

  public async handle(job) {
    try {
      const {
        data: { transactionId },
      } = job

      const order = await Order.query()
        .preload('team', (builder) =>
          builder.preload('teamGateway', (tgquery) => {
            tgquery.preload('gateway')
          })
        )
        .preload('orderProducts', (builder) => builder.preload('product'))
        .preload('client')
        .where('transactionId', transactionId)
        .firstOrFail()

      const orderId = order.id

      if (!['paid', 'delivered'].includes(order.status)) {
        const payment = PaymentFactory.createPayment(
          order.team.teamGateway.gateway.slug,
          Encryption.decrypt(order.team.teamGateway.gatewayData)!
        )

        if (!payment) {
          throw new Error('Payment method not found')
        }

        await payment.updateOrderStatus(order)

        await order.refresh()

        if (order.status === 'paid') {
          const data = {
            data: DateTime.now().toLocaleString(DateTime.DATETIME_SHORT),
            nomeDoCliente: order.client.name,
            descritivoDaVenda: `Produtos fisicos - ${order.orderProducts
              .map((prodt) => prodt.product.name)
              .join(', ')}`,
            valorFinal: order.value,
            produto: order.orderProducts.map((prodt) => prodt.product.name).join(', '),
          }

          await axios.post(
            Env.get('SHEETY_PHYSICAL_URL_BASE'),
            {
              pfSofoto: data,
            },
            { headers: { 'Content-Type': 'application/json' } }
          )

          Bull.add(new PaymentReceivedEmail().key, { email: order.client.email })
          Bull.add(new WhatsAppOrder().key, { orderId })

          WebSocket.io.emit('payment received physical', {
            orderId: order.id,
            status: order.status,
          })
        }
      }
    } catch (error) {
      throw new Error(error)
    }
  }
}
