/* eslint-disable camelcase */
import Encryption from '@ioc:Adonis/Core/Encryption'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import { DateTime } from 'luxon'

import OrderReceivedEmail from 'App/Jobs/OrderReceivedEmail/OrderReceivedEmail'
import WhatsAppOrder from 'App/Jobs/WhatsAppOrder/WhatsAppOrder'
import Client from 'App/Models/Client'
import Image from 'App/Models/Image'
import Order, { PaymentMethod } from 'App/Models/Order'
import OrderImage from 'App/Models/OrderImage'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'
import { StoreValidator } from 'App/Validators/ApiV2/Private/Checkout/StepTwo/Validator'

export default class Controller {
  public async store({ request, response, auth }: HttpContextContract) {
    const { orderId, paymentMethod } = await request.validate(StoreValidator)
    const user = auth.user as Client
    const order = await Order.query()
      .preload('images')
      .preload('team', (query) => {
        query.preload('teamGateway', (tgquery) => {
          tgquery.preload('gateway')
        })
      })
      .where('id', orderId)
      .firstOrNotFound()

    const now = DateTime.now()

    const hasValidQrCode = order.qrCode && order.qrCodeExpiresAt && order.qrCodeExpiresAt > now

    if (!hasValidQrCode && order.endToEndId) {
      return response.ok({
        qrCode: order.qrCode,
        orderId: order.id,
        orderValue: order.value,
        orderDate: order.createdAt,
      })
    }

    if (hasValidQrCode) {
      return response.ok({
        qrCode: order.qrCode,
        orderId: order.id,
        orderValue: order.value,
        orderDate: order.createdAt,
      })
    }

    const payment = PaymentFactory.createPayment(
      order.team.teamGateway.gateway.slug,
      Encryption.decrypt(order.team.teamGateway.gatewayData)!
    )

    if (!payment) {
      return response.badRequest({
        message: 'Payment method not found',
      })
    }

    const transaction = await payment.createPixTransaction(order)

    const currentOrder = await Order.query().where('id', orderId).first()

    if (
      currentOrder &&
      currentOrder.qrCode &&
      currentOrder.qrCodeExpiresAt &&
      currentOrder.qrCodeExpiresAt > now &&
      currentOrder.transactionId
    ) {
      return response.ok({
        qrCode: currentOrder.qrCode,
        orderId: currentOrder.id,
        orderValue: currentOrder.value,
        orderDate: currentOrder.createdAt,
      })
    }

    await order
      .merge({
        status: 'pending',
        paymentMethod: paymentMethod as PaymentMethod,
        transactionId: transaction.id,
        qrCode: transaction.qrCode,
        qrCodeExpiresAt: transaction.qrCodeExpiresAt,
      })
      .save()

    const orderImages = await OrderImage.query().where('orderId', orderId)
    const orderImagesReceived: Array<{ link: string; code?: string }> = []

    for await (const image of orderImages) {
      const imageLink = await Image.query()
        .where('id', image.imageId)
        .select('preview_link', 'code')
        .first()

      const previewImage = `https://preview.sofoto.com.br/${imageLink?.previewLink}`

      orderImagesReceived.push({
        link: previewImage,
        code: imageLink?.code,
      })
    }

    Bull.add(new OrderReceivedEmail().key, {
      email: user.email,
      orderNumber: transaction.id?.toString(),
      orderImages: orderImagesReceived,
      type: order.type,
      value: order.value,
    })

    Bull.add(new WhatsAppOrder().key, { orderId })

    return response.ok({
      qrCode: transaction.qrCode,
      orderId: order.id,
      orderValue: order.value,
      orderDate: order.createdAt,
    })
  }
}
