import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'

import Image from 'App/Models/Image'
import Order from 'App/Models/Order'
import User from 'App/Models/User'
import { IndexValidator } from 'App/Validators/ApiV1/Private/Order/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response, bouncer, auth }: HttpContextContract) {
    const { page = 1, perPage = 10, search } = await request.validate(PaginatorValidator)
    const { status, teamId: teamSearchId } = await request.validate(IndexValidator)

    const rawSearch = search?.replace(/%/g, '')

    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    await bouncer.with('AdminPolicy').authorize('masterOrSameTeam', Number(teamId))

    const user = auth.user! as User

    if (user.role === 'admin' || user.role === 'photographer') {
      const orders = await Order.query()
        .preload('client')
        .preload('orderImages')
        .preload('images', (builder) => builder.preload('event'))
        .if(search, (builder) =>
          builder.where((builderWhere) => {
            builderWhere
              .whereHas('client', (clientBuilder) =>
                clientBuilder.whereILike('name', search!).orWhereILike('email', search!)
              )
              .orWhereILike('endToEndId', search!)
              .orWhereHas('images', (imagesBuilder) => imagesBuilder.whereILike('code', search!))
              .orWhereILike('transactionId', search!)
              .orWhereILike('id', rawSearch!)
          })
        )
        .whereNot('status', 'draft')
        .where('teamId', teamId)
        .if(status !== 'all', (builder) => builder.where('status', status!))
        .orderBy('paidAt', 'desc')
        .paginate(page, Number(perPage))

      const ordersWithGroupImages = await Promise.all(
        orders.all().map(async (order) => {
          const group = [
            ...new Set(order.images.map((image) => image.group).filter(Boolean)),
          ] as string[]

          let groupImages: Image[] = []

          if (group.length > 0) {
            groupImages = await Image.query().whereIn('group', group).preload('event')
          }

          return {
            id: order.id,
            status: order.status,
            value: order.value,
            paymentMethod: order.paymentMethod,
            transactionId: order.transactionId,
            endToEndId: order.endToEndId,
            client: order.client,
            images: order.images,
            groupImages,
            paidAt: order.paidAt,
            readyToDeliver:
              order.orderImages.filter((image) => !image.treatedLink).length === 0 &&
              order.status === 'paid',
            events: [...new Set(order.images.map((image) => `${image.event.title}`))],
          }
        })
      )

      return response.ok({
        data: ordersWithGroupImages,
        meta: orders.getMeta(),
      })
    } else if (user.role === 'master') {
      const orders = await Order.query()
        .preload('client')
        .preload('orderImages')
        .preload('images', (builder) => builder.preload('event'))
        .if(search, (builder) =>
          builder.where((builderWhere) => {
            builderWhere
              .whereHas('client', (clientBuilder) =>
                clientBuilder.whereILike('name', search!).orWhereILike('email', search!)
              )
              .orWhereILike('endToEndId', search!)
              .orWhereHas('images', (imagesBuilder) => imagesBuilder.whereILike('code', search!))
              .orWhereILike('transactionId', search!)
              .orWhere('id', rawSearch!)
          })
        )
        .if(teamSearchId, (builder) => builder.where('team_id', teamSearchId!))
        .whereNot('status', 'draft')
        .if(status !== 'all', (builder) => builder.where('status', status!))
        .orderBy('paidAt', 'desc')
        .paginate(page, Number(perPage))

      const ordersWithGroupImages = await Promise.all(
        orders.all().map(async (order) => {
          const group = [
            ...new Set(order.images.map((image) => image.group).filter(Boolean)),
          ] as string[]

          let groupImages: Image[] = []

          if (group.length > 0) {
            groupImages = await Image.query().whereIn('group', group).preload('event')
          }

          return {
            id: order.id,
            status: order.status,
            value: order.value,
            paymentMethod: order.paymentMethod,
            transactionId: order.transactionId,
            endToEndId: order.endToEndId,
            client: order.client,
            images: order.images,
            groupImages,
            paidAt: order.paidAt,
            readyToDeliver:
              order.orderImages.filter((image) => !image.treatedLink).length === 0 &&
              order.status === 'paid',
            events: [...new Set(order.images.map((image) => `${image.event.title}`))],
          }
        })
      )

      return response.ok({
        data: ordersWithGroupImages,
        meta: orders.getMeta(),
      })
    }

    return response.noContent()
  }
}
