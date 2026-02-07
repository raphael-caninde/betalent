import {
  BaseModel,
  BelongsTo,
  HasMany,
  ManyToMany,
  belongsTo,
  column,
  hasMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Event from './Event'
import Order from './Order'
import OrderImage from './OrderImage'
import Tag from './Tag'
import User from './User'

export default class Image extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public ownerId: number

  @belongsTo(() => User, {
    foreignKey: 'ownerId',
  })
  public owner: BelongsTo<typeof User>

  @column()
  public eventId: number

  @belongsTo(() => Event, {
    foreignKey: 'eventId',
  })
  public event: BelongsTo<typeof Event>

  @column()
  public previewLink: string

  @column()
  public group: string | null

  @column.dateTime()
  public takenAt: DateTime

  @column()
  public code: string

  @column()
  public status: string

  @column()
  public confidence: number

  @column()
  public aiTags: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => Order, {
    pivotTable: 'order_images',
    pivotColumns: ['pack_discount', 'treated_link'],
  })
  public orders: ManyToMany<typeof Order>

  @manyToMany(() => Tag, {
    pivotTable: 'tag_images',
  })
  public tags: ManyToMany<typeof Tag>

  @hasMany(() => OrderImage)
  public orderImage: HasMany<typeof OrderImage>
}
