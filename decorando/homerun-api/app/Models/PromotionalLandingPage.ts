import type { DateTime } from 'luxon'
import { BaseModel, type BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Class from './Class'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class PromotionalLandingPage extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public classId: number

  @belongsTo(() => Class)
  public class: BelongsTo<typeof Class>

  @column()
  public promotionalTitle: string

  @column()
  public promotionalSubtitle: string

  @column()
  public promotionalText: string

  @column()
  public promotionalImage: string

  @column()
  public promotionalButtonText: string

  @column()
  public promotionalRdstationTag: string

  @column()
  public isActive: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
