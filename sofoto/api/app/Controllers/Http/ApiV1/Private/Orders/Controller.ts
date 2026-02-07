import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { DateTime } from 'luxon'

import Client from 'App/Models/Client'
import Image from 'App/Models/Image'
import Order, { Type } from 'App/Models/Order'
import User from 'App/Models/User'
import { IndexValidator, StoreValidator } from 'App/Validators/ApiV1/Private/Order/Validator'
import { PaginatorValidator } from 'App/Validators/PaginatorValidator'
import { IdParamsValidator, UpdateParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ request, response }: HttpContextContract) {
    const { page = 1, perPage = 10, search } = await request.validate(PaginatorValidator)
    const { status } = await request.validate(IndexValidator)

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
            .orWhereHas('images', (imagesBuilder) => imagesBuilder.whereILike('code', search!))
            .orWhereILike('transactionId', search!)
        })
      )
      .whereNot('status', 'draft')
      .if(status !== 'all', (builder) => builder.where('status', status!))
      .orderBy('paidAt', 'desc')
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
        paidAt: order.paidAt,
        readyToDeliver:
          order.orderImages.filter((image) => !image.treatedLink).length === 0 &&
          order.status === 'paid',
        events: [...new Set(order.images.map((image) => `${image.event.title}`))],
      })),
      meta: orders.getMeta(),
    })
  }

  public async store({ request, response }: HttpContextContract) {
    const {
      eventId,
      images: codeImages,
      products,
      teamId,
      value,
      type,
      email,
      name,
      telephone,
    } = await request.validate(StoreValidator)

    const client = await Client.updateOrCreate({ email }, { name, telephone })

    const order = await client.related('orders').create({
      type: type as Type,
      value,
      status: 'paid',
      transactionId: 'manual',
      paidAt: DateTime.now(),
      teamId,
    })

    if (type === 'images') {
      const images = await Image.query().where('eventId', eventId!).whereIn('code', codeImages!)

      await order.related('orderImages').createMany(images.map(({ id }) => ({ imageId: id })))
    }

    if (type === 'physical') {
      for await (const prodt of products!) {
        const image = await Image.query()
          .where('eventId', eventId!)
          .where('code', prodt.imageCode)
          .firstOrNotFound()

        await order
          .related('orderProducts')
          .create({ productId: prodt.productId, imageId: image.id })
      }
    }

    return response.created()
  }

  public async show({ request, response, auth }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)
    const user = auth.user as User

    const order = await Order.query()
      .preload('client', (builder) => builder.preload('addresses'))
      .where('id', id)
      .if(user.role !== 'master', (builder) => builder.where('teamId', user.teamId))
      .firstOrNotFound()

    return response.ok(order)
  }

  public async update({ request, response }: HttpContextContract) {
    const {
      params: { id },
      type,
    } = await request.validate(UpdateParamsValidator)

    const order = await Order.query().preload('client').where('id', id).firstOrNotFound()

    order.merge({ status: 'paid', type: type as Type }).save()

    return response.noContent()
  }

  public async destroy({ request, response }: HttpContextContract) {
    const {
      params: { id },
    } = await request.validate(IdParamsValidator)

    const order = await Order.findOrFail(id)

    await order.merge({ status: 'cancelled' }).save()

    return response.noContent()
  }
}
