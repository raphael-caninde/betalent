import {
  BaseModel,
  BelongsTo,
  HasMany,
  HasOne,
  ManyToMany,
  belongsTo,
  column,
  hasMany,
  hasOne,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Client from './Client'
import ClientCart from './ClientCart'
import Image from './Image'
import OrderDeliveryAddress from './OrderDeliveryAddress'
import OrderImage from './OrderImage'
import OrderProduct from './OrderProduct'
import Product from './Product'
import Team from './Team'
import ViewTotalSoldByTeam from './ViewTotalSoldByTeam'

export const status = [
  'pending',
  'paid',
  'delivered',
  'refunded',
  'draft',
  'cancelled',
  'awaiting_payment',
  'dispatched',
] as const

export const paymentMethod = ['pix'] as const

export type Status = (typeof status)[number]

export const type = ['physical', 'digital', 'images'] as const

export type Type = (typeof type)[number]

export type PaymentMethod = (typeof paymentMethod)[number]

export default class Order extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: number

  @belongsTo(() => Client, {
    foreignKey: 'clientId',
  })
  public client: BelongsTo<typeof Client>

  @column()
  public teamId: number

  @belongsTo(() => Team)
  public team: BelongsTo<typeof Team>

  @column()
  public value: number

  @column()
  public status: Status

  @column()
  public type: Type

  @column.dateTime()
  public paidAt: DateTime | null

  @column()
  public paymentMethod: PaymentMethod

  @column()
  public transactionId: string | number

  @column()
  public qrCode: string

  @column.dateTime()
  public qrCodeExpiresAt: DateTime | null

  @column()
  public endToEndId: string

  @column()
  public trackingLink: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasOne(() => OrderDeliveryAddress)
  public orderDeliveryAddress: HasOne<typeof OrderDeliveryAddress>

  @hasOne(() => ClientCart)
  public cart: HasOne<typeof ClientCart>

  @manyToMany(() => Image, {
    pivotTable: 'order_images',
    pivotColumns: ['pack_discount', 'treated_link'],
  })
  public images: ManyToMany<typeof Image>

  @hasMany(() => OrderProduct)
  public orderProducts: HasMany<typeof OrderProduct>

  @hasMany(() => OrderImage)
  public orderImages: HasMany<typeof OrderImage>

  @hasMany(() => ViewTotalSoldByTeam)
  public totalSoldByTeam: HasMany<typeof ViewTotalSoldByTeam>

  @manyToMany(() => Product, {
    pivotTable: 'order_products',
    pivotColumns: ['image_id', 'type', 'image_url'],
  })
  public products: ManyToMany<typeof Product>
}
