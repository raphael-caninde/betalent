import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Image from './Image'
import Order from './Order'
import Product from './Product'

export const type = ['bought_image', 'personal_image'] as const

export type Type = (typeof type)[number]

export default class OrderProduct extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column()
  public productId: number

  @column()
  public orderId: number

  @column()
  public imageId: number | null

  @column()
  public type: Type

  @column()
  public imageName: string | null

  @column.dateTime()
  public imageTakenAt: DateTime | null

  @column()
  public imageUrl: string | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @belongsTo(() => Product, {
    foreignKey: 'productId',
  })
  public product: BelongsTo<typeof Product>

  @belongsTo(() => Order, {
    foreignKey: 'orderId',
  })
  public order: BelongsTo<typeof Order>

  @belongsTo(() => Image, {
    foreignKey: 'imageId',
  })
  public image: BelongsTo<typeof Image>
}
