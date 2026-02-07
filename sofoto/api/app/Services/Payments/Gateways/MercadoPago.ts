/* eslint-disable camelcase */
import { DateTime } from 'luxon'
import { MercadoPagoConfig, Payment as MercadoPagoPayment } from 'mercadopago'

import Order, { Status } from 'App/Models/Order'
import { ApplicationFee } from 'App/Utils/ApplicationFee'
import { CreateCustomer } from 'App/Utils/MercadoPago'

import { Payment } from '../Payment'
import { Tokens } from '../PaymentFactory'

export class MercadoPago extends Payment {
  public getOauthToken(_teamGatewayId: number): Promise<void> {
    throw new Error('Method not implemented.')
  }

  constructor(protected tokens: Tokens) {
    super('mercadopago')
  }

  public async createPixTransaction(order: Order): Promise<{
    qrCode?: string
    qrCodeBase64?: string
    ticketUrl?: string
    id?: number
  }> {
    try {
      await order.load('client')
      const user = order.client

      if (!this.tokens) {
        throw new Error('Tokens not found')
      }

      const mercadoPagoClient = new MercadoPagoConfig({ accessToken: this.tokens.accessToken! })
      const payments = new MercadoPagoPayment(mercadoPagoClient)

      if (order.transactionId && order.status !== 'cancelled') {
        const payment = await payments.get({ id: order.transactionId })

        return {
          qrCode: payment.point_of_interaction?.transaction_data?.qr_code,
          qrCodeBase64: payment.point_of_interaction?.transaction_data?.qr_code_base64,
          ticketUrl: payment.point_of_interaction?.transaction_data?.ticket_url,
        }
      }

      await CreateCustomer(user, mercadoPagoClient)

      const body: {
        transaction_amount: number
        payment_method_id: string
        description: string
        installments: number
        application_fee?: string
        date_of_expiration: string
        payer: {
          type: string
          id: string
          email: string
        }
      } = {
        transaction_amount: order.value,
        payment_method_id: 'pix',
        description: `fotos digitais - ${order.images.map((image) => image.code).join(', ')}`,
        installments: 1,
        application_fee: ApplicationFee(order.value) as unknown as string,
        date_of_expiration: DateTime.now().plus({ day: 1 }).toString(),
        payer: {
          type: 'customer',
          id: user.mercadoPagoCustomerId,
          email: user.email,
        },
      }

      if (order.teamId === 2) {
        delete body.application_fee
      }
      const payment = await payments.create({
        body,
      })

      await order
        .merge({
          transactionId: payment.id!,
        })
        .save()

      return {
        qrCode: payment.point_of_interaction?.transaction_data?.qr_code,
        qrCodeBase64: payment.point_of_interaction?.transaction_data?.qr_code_base64,
        ticketUrl: payment.point_of_interaction?.transaction_data?.ticket_url,
        id: payment.id,
      }
    } catch (error) {
      throw error
    }
  }

  public async getPixTransaction(order: Order): Promise<string> {
    await order.load('client')

    if (!this.tokens) {
      throw new Error('Tokens not found')
    }

    const mercadoPagoClient = new MercadoPagoConfig({ accessToken: this.tokens.accessToken! })

    const paymentConfig = new MercadoPagoPayment(mercadoPagoClient)
    const payment = await paymentConfig.get({ id: order.transactionId })

    if (!payment) {
      const pix = await this.createPixTransaction(order)

      if (!pix) {
        throw new Error('Pix not found')
      }

      return pix.qrCode || ''
    }

    return payment.point_of_interaction?.transaction_data?.qr_code || ''
  }

  public async updateOrderStatus(order: Order): Promise<void> {
    const statuses = {
      pending: 'pending',
      approved: 'paid',
      refunded: 'refunded',
      cancelled: 'cancelled',
    }

    if (!this.tokens) {
      throw new Error('Tokens not found')
    }

    const mercadoPagoClient = new MercadoPagoConfig({ accessToken: this.tokens.accessToken! })

    const paymentConfig = new MercadoPagoPayment(mercadoPagoClient)
    const payment = await paymentConfig.get({ id: order.transactionId })

    await order
      .merge({
        status: (statuses[payment.status!] as Status) || 'pending',
        paidAt: statuses[payment.status!] === 'paid' ? DateTime.now() : null,
      })
      .save()
  }
}
