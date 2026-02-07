import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Team from './Team'

export default class Pricing extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public normalPrice: number

  @column()
  public thirtyDaysPrice: number

  @column()
  public sixtyDaysPrice: number

  @column()
  public twoImagesPercentage: number

  @column()
  public threeImagesPercentage: number

  @column()
  public fourImagesPercentage: number

  @column()
  public fiveImagesPercentage: number

  @column()
  public sixImagesPercentage: number

  @column()
  public teamId: number

  @belongsTo(() => Team)
  public team: BelongsTo<typeof Team>

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
