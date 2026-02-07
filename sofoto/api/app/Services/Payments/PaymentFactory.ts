import log from '@ioc:Adonis/Core/Logger'

import { InterBank } from './Gateways/InterBank'
import { MercadoPago } from './Gateways/MercadoPago'
import { Payment } from './Payment'

export type Tokens = {
  clientId?: string
  clientSecret?: string
  certificate?: string
  certificateKey?: string
  accessToken?: string
  expiresIn?: string
  pixKey?: string
  refreshToken?: string
}

export class PaymentFactory {
  public static createPayment(gatewayName: string, tokens: Tokens): Payment | null {
    switch (gatewayName) {
      case 'banco-inter':
        return new InterBank(tokens)
      case 'mercado-pago':
        return new MercadoPago(tokens)
      default:
        log.fatal('Invalid payment gateway', { gatewayName })
        throw new Error('Invalid payment gateway')
    }
  }
}
