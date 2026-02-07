import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'

import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

import Event from './Event'
import Order from './Order'

export default class ViewTotalSoldByTeam extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  public static table = 'view_total_sold_by_team'

  @column()
  public orderId: number

  @belongsTo(() => Order, {
    foreignKey: 'orderId',
  })
  public order: BelongsTo<typeof Order>

  @column()
  public eventId: number

  @belongsTo(() => Event, {
    foreignKey: 'eventId',
  })
  public event: BelongsTo<typeof Event>

  @column()
  public teamId: number

  @column()
  public group: string | null

  @column()
  public totalGroup: number
}
