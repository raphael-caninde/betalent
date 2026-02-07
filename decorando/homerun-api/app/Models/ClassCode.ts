import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Class from './Class'

export default class ClassCode extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public classId: number

  @belongsTo(() => Class)
  public class: BelongsTo<typeof Class>

  @column()
  public code: string

  @column()
  public type: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
