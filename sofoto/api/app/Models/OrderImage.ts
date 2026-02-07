import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import { tinyIntToBoolean } from 'App/Utils/Formatters'

import Image from './Image'
import Order from './Order'

export default class OrderImage extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public orderId: number

  @belongsTo(() => Order, {
    foreignKey: 'orderId',
  })
  public order: BelongsTo<typeof Order>

  @column()
  public imageId: number

  @belongsTo(() => Image, {
    foreignKey: 'imageId',
  })
  public image: BelongsTo<typeof Image>

  @column({ consume: (value) => tinyIntToBoolean(value) })
  public packDiscount: boolean

  @column()
  public treatedLink: string | null
}
