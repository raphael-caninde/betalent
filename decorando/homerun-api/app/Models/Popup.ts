import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Class from './Class'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class Popup extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public classId: number

  @belongsTo(() => Class)
  public class: BelongsTo<typeof Class>

  @column()
  public forPaidClasses: boolean

  @column()
  public onOpen: boolean

  @column()
  public onClose: boolean

  @column()
  public delay: number

  @column.dateTime()
  public startAt: DateTime

  @column.dateTime()
  public endAt: DateTime

  @column()
  public desktopPicture: string

  @column()
  public mobilePicture: string

  @column()
  public accessTime: number

  @column()
  public link: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
