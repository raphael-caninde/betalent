import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Client from './Client'
import Image from './Image'
import Order from './Order'
import Product from './Product'
import Team from './Team'

export const types = ['image', 'physical', 'digital'] as const

export type ItemsType = {
  image: Array<{
    preview?: string
    previewLink?: string
    groupId?: string
    id: string
    value: number
    originalValue: number
    type: 'combo' | 'image'
    eventType: string
    eventImages: {
      eventId: number
      imagesId: Array<number>
    }
  }>
  physical: Array<{
    id: string
    productId: number
    productImageId: number
    productManualImage: string
    product: Product
    formattedImage: string | Image[]
  }>
  digital: Array<{
    id: string
    value: number
    type: string
  }>
}

export type ItemType = (typeof types)[number]

export default class ClientCart extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public orderId: number | null

  @belongsTo(() => Order)
  public order: BelongsTo<typeof Order>

  @column()
  public teamId: number

  @belongsTo(() => Team)
  public team: BelongsTo<typeof Team>

  @column()
  public clientId: Number

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column({
    prepare: (value) => JSON.stringify(value),
  })
  public items: ItemsType

  @column()
  public guestIp: string | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
