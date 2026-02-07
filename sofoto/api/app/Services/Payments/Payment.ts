import { DateTime } from 'luxon'

import Order from 'App/Models/Order'

export abstract class Payment {
  protected constructor(protected gatewayName: string) {}

  public abstract createPixTransaction(order: Order): Promise<{
    qrCodeExpiresAt?: DateTime
    qrCode?: string
    qrCodeBase64?: string
    ticketUrl?: string
    id?: number
  }>

  public abstract getOauthToken(teamGatewayId: number): Promise<void>

  public abstract getPixTransaction(order: Order): Promise<string>

  public abstract updateOrderStatus(order: Order): Promise<void>
}
