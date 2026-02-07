import { DateTime } from 'luxon'

export interface ClientData {
  id: number
  name: string
  email: string
  telephone: string | null
  bike?: string | null
  instagram?: string | null
}

export interface OrderData {
  id: number
  value: number
  status: string
  type: string
  paymentMethod: string
  transactionId?: string | number
  qrCode?: string
  qrCodeExpiresAt?: DateTime | null
  endToEndId?: string
  trackingLink?: string
  paidAt?: DateTime | null
  createdAt: DateTime | null
  updatedAt: DateTime | null
}

export interface OrderImageData {
  imageId: number
  code: string
  packDiscount: boolean
  treatedLink: string | null
  eventOcurredAt: DateTime
}

export interface N8NOrderPayload {
  type: string
  order: OrderData
  client: ClientData
  orderImages: OrderImageData[]
  sentAt: string
}

export interface N8NTokenPayload {
  type: 'login-token'
  client: {
    id: number
    name: string
    email: string
    telephone: string | null
  }
  token: string
  sentAt: string
}

export type N8NPayload = N8NOrderPayload | N8NTokenPayload
