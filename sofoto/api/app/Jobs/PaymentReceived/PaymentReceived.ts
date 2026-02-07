import Encryption from '@ioc:Adonis/Core/Encryption'
import Database from '@ioc:Adonis/Lucid/Database'
import Bull, { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'

import { PaymentReceivedType } from 'App/JobsTypes/JobsTypes'
import Client from 'App/Models/Client'
import Event from 'App/Models/Event'
import Image from 'App/Models/Image'
import Order from 'App/Models/Order'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'
import WebSocket from 'App/Services/WebSocket'
import { insertInSheety } from 'App/Utils/Sheety'

import PaymentReceivedEmail from './PaymentReceivedEmail'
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

export default class PaymentReceived implements JobContract {
  public key = 'PaymentReceived'

  public options: JobsOptions = {
    removeOnComplete: 10000,
  }

  public async handle(job: PaymentReceivedType) {
    const {
      data: { transactionId },
    } = job

    const order = await Order.query()
      .preload('team', (builder) =>
        builder.preload('users').preload('teamGateway', (tgquery) => {
          tgquery.preload('gateway')
        })
      )
      .preload('images')
      .where('transactionId', transactionId)
      .firstOrFail()

    const orderId = order.id

    const orderImages = await Image.query()
      .select(Database.raw('GROUP_CONCAT(images.code) as images, images.event_id, images.owner_id'))

      .whereHas('orders', (builder) => builder.where('orders.id', order.id))
      .groupBy('event_id')
      .groupBy('owner_id')

    const events = await Event.query().whereIn(
      'id',
      orderImages.map((image) => image.eventId)
    )
    const client = await Client.query().where('id', order.clientId).firstOrFail()

    if (!['paid', 'delivered'].includes(order.status)) {
      let list = ''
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
        events.forEach(async (event, index) => {
          const images = orderImages.filter((image) => image.eventId === event.id)

          list += `${event.occurredAt.toFormat('dd/MM/yyyy')} - ${images.map((image) =>
            image.$extras.images.split(',').map((i: string) => i)
          )} ${index === events.length - 1 ? '' : '\n'}`
        })

        const group = order.images.map((image) => image.group).filter(Boolean) as string[]

        let groupImages: Image[] = []

        if (group.length > 0) {
          groupImages = await Image.query().whereIn('group', group)
        }

        const groupImagesList = groupImages.map((image) => image.code).join(', ')

        await insertInSheety({
          orderImages,
          imagesList: list,
          team: order.team,
          client,
          order,
          groupImagesList,
        })
        WebSocket.io.emit('payment received images', {
          orderId: order.id,
          status: order.status,
        })

        Bull.add(new PaymentReceivedEmail().key, { email: client.email })
        Bull.add(new WhatsAppOrder().key, { orderId })
      }
    }
  }
}
