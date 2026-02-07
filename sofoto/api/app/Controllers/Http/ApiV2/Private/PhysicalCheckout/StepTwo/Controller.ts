/* eslint-disable camelcase */
import Encryption from '@ioc:Adonis/Core/Encryption'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import { DateTime } from 'luxon'

import OrderReceivedEmail from 'App/Jobs/OrderReceivedEmail/OrderReceivedEmail'
import WhatsAppOrder from 'App/Jobs/WhatsAppOrder/WhatsAppOrder'
import Client from 'App/Models/Client'
import Order, { PaymentMethod } from 'App/Models/Order'
import { PaymentFactory } from 'App/Services/Payments/PaymentFactory'
import { StoreValidator } from 'App/Validators/ApiV2/Private/PhysicalCheckout/StepTwo/Validator'

export default class Controller {
  public async store({ request, response, auth }: HttpContextContract) {
    const { orderId, paymentMethod, address, cpf } = await request.validate(StoreValidator)
    const user = auth.user as Client

    const order = await Order.query()
      .preload('products')
      .preload('team', (query) => {
        query.preload('teamGateway', (tgquery) => {
          tgquery.preload('gateway')
        })
      })
      .where('id', orderId)
      .firstOrNotFound()

    await user.merge({ cpf }).save()

    await user
      .related('addresses')
      .firstOrCreate(
        { cep: address.cep, address: address.address },
        { ...address, isChargeAddress: true }
      )

    const now = DateTime.now()

    const hasValidQrCode = order.qrCode && order.qrCodeExpiresAt && order.qrCodeExpiresAt > now

    if (hasValidQrCode) {
      return response.ok({
        qrCode: order.qrCode,
        orderId: order.id,
        orderValue: order.value,
        orderDate: order.createdAt,
      })
    }

    if (order.transactionId && order.status !== 'cancelled') {
      const payment = PaymentFactory.createPayment(
        order.team.teamGateway.gateway.slug,
        Encryption.decrypt(order.team.teamGateway.gatewayData)!
      )

      if (!payment) {
        return response.badRequest({
          message: 'Método de pagamento não encontrado',
        })
      }

      const qrCode = await payment.getPixTransaction(order)

      return response.json({
        qrCode: order.qrCode ? order.qrCode : qrCode,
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
        message: 'Método de pagamento não encontrado',
      })
    }

    const transaction = await payment.createPixTransaction(order)

    if (!transaction) {
      return response.badRequest({ message: 'Erro ao criar transação' })
    }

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

    await order.refresh()

    await order
      .merge({
        status: 'awaiting_payment',
        paymentMethod: paymentMethod as PaymentMethod,
        qrCode: transaction.qrCode,
        transactionId: transaction.id,
        qrCodeExpiresAt: transaction.qrCodeExpiresAt,
      })
      .save()

    Bull.add(new OrderReceivedEmail().key, {
      email: user.email,
      orderNumber: order.transactionId.toString(),
      type: order.type,
      value: order.value,
    })

    Bull.add(new WhatsAppOrder().key, { orderId })

    return response.ok({
      qrCode: transaction.qrCode,
      qrCodeBase64: transaction.qrCodeBase64,
      ticketUrl: transaction.ticketUrl,
      orderId: order.id,
      orderValue: order.value,
      orderDate: order.createdAt,
    })
  }
}
