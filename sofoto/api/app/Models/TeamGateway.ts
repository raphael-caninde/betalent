import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Gateway from './Gateway'
import Team from './Team'

export default class TeamGateway extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public teamId: number

  @belongsTo(() => Team)
  public team: BelongsTo<typeof Team>

  @column()
  public gatewayId: number

  @belongsTo(() => Gateway)
  public gateway: BelongsTo<typeof Gateway>

  @column()
  public gatewayData: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
