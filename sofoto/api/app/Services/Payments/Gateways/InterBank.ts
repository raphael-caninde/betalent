/* eslint-disable camelcase */
import https from 'https'

import Drive from '@ioc:Adonis/Core/Drive'
import Encryption from '@ioc:Adonis/Core/Encryption'
import Env from '@ioc:Adonis/Core/Env'
import axios from 'axios'
import { DateTime } from 'luxon'

import Order from 'App/Models/Order'
import TeamGateway from 'App/Models/TeamGateway'

import { Payment } from '../Payment'
import { Tokens } from '../PaymentFactory'

export class InterBank extends Payment {
  constructor(protected tokens: Tokens) {
    super('interbank')
  }

  public async createPixTransaction(order: Order): Promise<{
    qrCodeExpiresAt?: DateTime
    qrCode?: string
    qrCodeBase64?: string
    ticketUrl?: string
    id?: number
  }> {
    const teamGateway = await TeamGateway.query().where('teamId', order.teamId).firstOrFail()

    if (!this.tokens) {
      throw new Error('Tokens not found')
    }

    if (DateTime.fromISO(this.tokens.expiresIn!).diffNow('hour').toObject().hours! < 0) {
      await this.getOauthToken(teamGateway.id)
      await teamGateway.refresh()
      this.tokens = Encryption.decrypt(teamGateway.gatewayData)!
    }

    const httpsAgent = new https.Agent({
      cert: await Drive.use('certificates').get(this.tokens.certificate!),
      key: await Drive.use('certificates').get(this.tokens.certificateKey!),
    })

    await order.load('orderImages', (query) => {
      query.preload('image')
    })
    await order.load('client')
    const requestData = {
      calendario: {
        expiracao: 86400,
      },
      devedor: {
        nome: order.client.name,
        cpf: order.client.cpf?.replace(/\D/g, ''),
      },
      valor: {
        original: order.value.toFixed(2),
      },
      chave: this.tokens.pixKey,
      infoAdicionais: [
        {
          nome: 'Fotos digitais',
          valor: order.orderImages.map((img) => img.image.code).join(', ') || 'fotos digitais',
        },
      ],
    }

    const config = {
      httpsAgent,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.tokens.accessToken}`,
      },
    }

    const { data } = await axios
      .post(`${Env.get('INTERBANK_API')}/pix/v2/cob`, requestData, config)
      .catch((error) => {
        throw new Error(error)
      })

    const expiresAt = DateTime.now().plus({ seconds: 86400 })

    return {
      id: data.txid,
      qrCode: data.pixCopiaECola,
      qrCodeExpiresAt: expiresAt,
      qrCodeBase64: '',
      ticketUrl: '',
    }
  }

  public async getOauthToken(teamGatewayId: number): Promise<void> {
    const teamGateway = await TeamGateway.query().where('id', teamGatewayId).firstOrFail()

    if (!this.tokens) {
      throw new Error('Tokens not found')
    }

    const httpsAgent = new https.Agent({
      cert: await Drive.use('certificates').get(this.tokens.certificate!),
      key: await Drive.use('certificates').get(this.tokens.certificateKey!),
    })

    const data = new URLSearchParams()

    data.append('grant_type', 'client_credentials')
    data.append('client_id', this.tokens.clientId!)
    data.append('client_secret', this.tokens.clientSecret!)
    data.append('scope', 'cob.write cob.read pix.read webhook.write webhook.read')

    const config = {
      httpsAgent,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }

    const getTokens = await axios
      .post(`${Env.get('INTERBANK_API')}/oauth/v2/token`, data, config)
      .catch((error) => {
        throw new Error(`Error getting this.tokens from InterBank: ${error}`)
      })

    await teamGateway
      .merge({
        gatewayData: Encryption.encrypt({
          ...this.tokens,
          accessToken: getTokens.data.access_token,
          expiresIn: DateTime.now().plus({ seconds: getTokens.data.expires_in }),
        }),
      })
      .save()
    this.tokens = {
      ...this.tokens,
      accessToken: getTokens.data.access_token,
      expiresIn: DateTime.now().plus({ seconds: getTokens.data.expires_in }).toString(),
    }
    await this.verifyWebhook()
  }

  private async verifyWebhook(): Promise<void> {
    const httpsAgent = new https.Agent({
      cert: await Drive.use('certificates').get(this.tokens!.certificate!),
      key: await Drive.use('certificates').get(this.tokens!.certificateKey!),
    })

    const data = await axios
      .get(`${Env.get('INTERBANK_API')}/pix/v2/webhook/${this.tokens!.pixKey}`, {
        httpsAgent,
        headers: {
          Authorization: `Bearer ${this.tokens!.accessToken}`,
        },
      })
      .catch((error) => {
        return error
      })

    if (data?.webhookUrl?.contains('sofoto')) {
      return
    }

    await axios
      .put(
        `${Env.get('INTERBANK_API')}/pix/v2/webhook/${this.tokens!.pixKey}`,
        { webhookUrl: `https://api.sofoto.com.br/webhooks/payments` },
        {
          httpsAgent,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.tokens!.accessToken}`,
          },
        }
      )
      .catch((error) => {
        return error
      })

    return
  }

  public async getPixTransaction(order: Order): Promise<string> {
    const now = DateTime.now()
    const isQrCodeExpired = !order.qrCodeExpiresAt || now > order.qrCodeExpiresAt
    const isPaidOrDelivered = order.status === 'paid' || order.status === 'delivered'

    if (isPaidOrDelivered) {
      return order.qrCode || ''
    }

    if (!order.qrCode || isQrCodeExpired) {
      const pix = await this.createPixTransaction(order)

      await order
        .merge({
          status: 'pending',
          paymentMethod: 'pix',
          transactionId: pix.id,
          qrCode: pix.qrCode,
          qrCodeExpiresAt: pix.qrCodeExpiresAt,
        })
        .save()

      if (!pix.qrCode) {
        throw new Error('Error creating pix transaction')
      }

      return pix.qrCode
    }

    return order.qrCode
  }

  public async updateOrderStatus(order: Order): Promise<void> {
    const statuses = {
      ATIVA: order.type === 'physical' ? 'awaiting_payment' : 'pending',
      CONCLUIDA: 'paid',
      REMOVIDA_PELO_PSP: 'refunded',
      REMOVIDA_PELO_USUARIO_RECEBEDOR: 'cancelled',
    }

    if (DateTime.fromISO(this.tokens.expiresIn!).diffNow('hour').toObject().hours! < 0) {
      const teamGateway = await TeamGateway.query().where('teamId', order.teamId).firstOrFail()

      await this.getOauthToken(teamGateway.id)
      await teamGateway.refresh()
      this.tokens = Encryption.decrypt(teamGateway.gatewayData)!
    }

    const httpsAgent = new https.Agent({
      cert: await Drive.use('certificates').get(this.tokens.certificate!),
      key: await Drive.use('certificates').get(this.tokens.certificateKey!),
    })

    const config = {
      httpsAgent,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.tokens.accessToken}`,
      },
    }

    const { data } = await axios
      .get(`${Env.get('INTERBANK_API')}/pix/v2/cob/${order.transactionId}`, config)
      .catch((error) => {
        return error
      })

    if (order.status === 'paid' && statuses[data.status] === 'pending') {
      return
    }

    await order
      .merge({
        endToEndId: data?.pix && data.pix.length > 0 ? data.pix[0].endToEndId : null,
        status: statuses[data.status] || 'pending',
        paidAt: statuses[data.status] === 'paid' ? DateTime.now() : null,
      })
      .save()
  }
}
