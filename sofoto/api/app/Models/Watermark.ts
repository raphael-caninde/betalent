import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Team from './Team'

export const orientation = ['vertical', 'horizontal'] as const

export type Orientation = (typeof orientation)[number]

export default class Watermark extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public teamId: number

  @belongsTo(() => Team, {
    foreignKey: 'teamId',
  })
  public team: BelongsTo<typeof Team>

  @column()
  public orientation: Orientation

  @column()
  public link: string

  @column()
  public codeX: number

  @column()
  public codeY: number

  @column()
  public dateX: number

  @column()
  public dateY: number

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
