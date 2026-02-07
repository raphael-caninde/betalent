import { slugify } from '@ioc:Adonis/Addons/LucidSlugify'
import { BaseModel, BelongsTo, HasMany, belongsTo, column, hasMany } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import OrderProduct from './OrderProduct'
import ProductSubType from './ProductSubType'

export const type = ['physical', 'digital', 'images'] as const

export type Type = (typeof type)[number]

export default class Product extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public name: string

  @column()
  @slugify({
    strategy: 'dbIncrement',
    fields: ['name'],
  })
  public slug: string

  @column()
  public price: number

  @column()
  public daysToDeliver: number

  @column()
  public size: string

  @column()
  public type: Type

  @column()
  public subTypeId: number

  @belongsTo(() => ProductSubType, {
    foreignKey: 'subTypeId',
  })
  public subType: BelongsTo<typeof ProductSubType>

  @hasMany(() => OrderProduct)
  public orderProducts: HasMany<typeof OrderProduct>

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
