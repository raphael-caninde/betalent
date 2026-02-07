import { JobContract, JobsOptions } from '@ioc:Rocketseat/Bull'

import { WhatsAppOrderType } from 'App/JobsTypes/JobsTypes'
import Order from 'App/Models/Order'
import Evolution from 'App/Services/EvolutionWhatsApp/Evolution'

export default class WhatsAppOrder implements JobContract {
  public key = 'WhatsAppOrderJob'

  public options: JobsOptions = {
    removeOnComplete: 1000,
  }

  public async handle(job: WhatsAppOrderType) {
    const {
      data: { orderId },
    } = job

    try {
      const evolutionService = new Evolution()

      const order = await Order.query()
        .where('id', orderId)
        .preload('client')
        .preload('orderImages', (orderImageQuery) => {
          orderImageQuery.preload('image', (imageQuery) => {
            imageQuery.preload('event')
          })
        })
        .firstOrFail()

      await evolutionService.sendOrderData(order)
    } catch (error) {
      throw error
    }
  }
}
