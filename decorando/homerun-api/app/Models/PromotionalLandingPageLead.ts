import type { DateTime } from 'luxon'
import { BaseModel, belongsTo, type BelongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Class from './Class'
import Client from './Client'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class PromotionalLandingPageLead extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public classId: number

  @belongsTo(() => Class)
  public class: BelongsTo<typeof Class>

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public promoLpId: number

  @belongsTo(() => Client)
  public promotionalLP: BelongsTo<typeof Client>

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
