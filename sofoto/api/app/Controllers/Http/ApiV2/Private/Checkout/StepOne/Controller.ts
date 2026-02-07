import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'

import Client from 'App/Models/Client'
import ClientCart from 'App/Models/ClientCart'
import Image from 'App/Models/Image'
import Pricing from 'App/Models/Pricing'
import { PricingCalculator } from 'App/Utils/PricingCalculator'

export default class Controller {
  public async store({ response, auth }: HttpContextContract) {
    const user = auth.user as Client
    const clientCart = await ClientCart.query()
      .where('client_id', user.id)
      .whereNull('orderId')
      .firstOrNotFound()

    const pricing = await Pricing.query().where('team_id', clientCart.teamId).firstOrNotFound()

    const calculator = new PricingCalculator(pricing)

    const groups = await Image.query()
      .preload('event')
      .select(Database.raw('GROUP_CONCAT(id) as images'), 'group', 'event_id')
      .whereIn(
        'group',
        clientCart.items['image']
          .filter((purchase) => purchase.type === 'combo')
          .map((purchase) => purchase.groupId!)
      )
      .groupBy('group')
      .groupBy('event_id')
      .count('* as total')

    // Convert groups to GroupCalculation type
    const groupsForCalculation = groups.map((group) => ({
      $extras: {
        images: group.$extras.images,
        total: Number(group.$extras.total),
      },
      event: {
        occurredAt: group.event.occurredAt,
      },
    }))

    const eventsPurchases = clientCart.items['image']
      .filter((purchase) => purchase.type === 'image')
      .map((purchase) => purchase.eventImages!.imagesId)
      .flat()

    const imagesByEvent = await Image.query()
      .preload('event')
      .select(
        Database.raw(
          'GROUP_CONCAT(id) as images, COUNT(*) as total, event_id, IF(ABS(DATEDIFF(images.taken_at, NOW())) >= 60,123, images.group) as groupFormatted'
        )
      )
      .whereIn('id', eventsPurchases)
      .groupBy('event_id')
      .groupBy('groupFormatted')

    const imagesByEventForCalculation = imagesByEvent.map((event) => ({
      $extras: {
        images: event.$extras.images,
        group: event.$extras.groupFormatted,
      },
      event: {
        occurredAt: event.event.occurredAt,
      },
    }))

    const orderTotal = calculator.calculateOrderTotal(
      groupsForCalculation,
      imagesByEventForCalculation
    )

    const order = await user.related('orders').create({
      value: orderTotal,
      teamId: clientCart.teamId,
      status: 'draft',
      type: 'images',
    })

    await order
      .related('orderImages')
      .createMany(
        [
          ...groups
            .map((group) => group.$extras.images.split(',').map((image: string) => Number(image)))
            .flat(),
          ...imagesByEvent
            .map((event) => event.$extras.images.split(',').map((image: string) => Number(image)))
            .flat(),
        ].map((image) => ({ imageId: image }))
      )

    await clientCart.merge({ orderId: order.id }).save()

    return response.ok({
      orderId: order.id,
    })
  }
}
