import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Popup from './Popup'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Client from './Client'

export default class PopupsTrackings extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public popupId: number

  @column()
  public clientId: string

  @column()
  public totalClicks: number

  @column()
  public clickDate: Date | string | DateTime

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @belongsTo(() => Popup)
  public popup: BelongsTo<typeof Popup>

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>
}
