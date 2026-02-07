import { slugify } from '@ioc:Adonis/Addons/LucidSlugify'
import { BaseModel, HasMany, HasOne, column, hasMany, hasOne } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Event from './Event'
import GoogleAuth from './GoogleAuth'
import Order from './Order'
import Pricing from './Pricing'
import Tag from './Tag'
import TeamGateway from './TeamGateway'
import User from './User'
import Watermark from './Watermark'

export default class Team extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  @slugify({
    strategy: 'dbIncrement',
    fields: ['name'],
  })
  public slug: string

  @column()
  public name: string

  @column()
  public logo: string | null

  @column()
  public physicalProduct: boolean

  @column()
  public bannerImage: string

  @column()
  public mainPhotographer: string

  @column()
  public instagram: string

  @column()
  public teamAddress: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => User)
  public users: HasMany<typeof User>

  @hasOne(() => Pricing)
  public prices: HasOne<typeof Pricing>

  @hasMany(() => Order)
  public orders: HasMany<typeof Order>

  @hasMany(() => Tag)
  public tags: HasMany<typeof Tag>

  @hasMany(() => Event)
  public events: HasMany<typeof Event>

  @hasMany(() => Watermark)
  public watermarks: HasMany<typeof Watermark>

  @hasOne(() => TeamGateway)
  public teamGateway: HasOne<typeof TeamGateway>

  @hasOne(() => GoogleAuth)
  public googleAuth: HasOne<typeof GoogleAuth>
}
