import Env from '@ioc:Adonis/Core/Env'
import axios from 'axios'

import Client from 'App/Models/Client'
import Order from 'App/Models/Order'

import { N8NOrderPayload, N8NPayload, N8NTokenPayload } from './Types'

export default class Evolution {
  public async sendOrderData(order: Order): Promise<void> {
    const orderData: N8NOrderPayload = {
      type: 'transactional-message',
      order: {
        id: order.id,
        value: order.value,
        status: order.status,
        type: order.type,
        paymentMethod: order.paymentMethod,
        transactionId: order.transactionId,
        qrCode: order.qrCode,
        qrCodeExpiresAt: order.qrCodeExpiresAt,
        endToEndId: order.endToEndId,
        trackingLink: order.trackingLink,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },

      client: {
        id: order.client.id,
        name: order.client.name,
        email: order.client.email,
        telephone: order.client.telephone,
        bike: order.client.bike,
        instagram: order.client.instagram,
      },

      orderImages: order.orderImages.map((orderImage) => ({
        imageId: orderImage.imageId,
        code: orderImage.image.code,
        packDiscount: orderImage.packDiscount,
        treatedLink: orderImage.treatedLink,
        eventOcurredAt: orderImage.image.event.occurredAt,
      })),

      sentAt: new Date().toISOString(),
    }

    await this.sendToN8N(orderData)
  }

  public async sendToken(client: Client, token: string): Promise<void> {
    const tokenData: N8NTokenPayload = {
      type: 'login-token',
      client: {
        id: client.id,
        name: client.name,
        email: client.email,
        telephone: client.telephone,
      },
      token,
      sentAt: new Date().toISOString(),
    }

    await this.sendToN8N(tokenData)
  }

  private async sendToN8N(data: N8NPayload): Promise<void> {
    await axios.post(`${Env.get('N8N_WEBHOOK_URL')}`, data, {
      headers: {
        'Content-Type': 'application/json',
      },
      auth: {
        username: Env.get('N8N_AUTH_USERNAME'),
        password: Env.get('N8N_AUTH_PASSWORD'),
      },
      timeout: 10000,
    })
  }
}
