import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import Class from './Class'
import ClassCode from './ClassCode'

export default class ClassClient extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public classId: number

  @belongsTo(() => Class)
  public class: BelongsTo<typeof Class>

  @column()
  public isRefunded: boolean

  @column()
  public isCanceled: boolean

  @column()
  public isLifetime: boolean

  @column()
  public codeId: number | null

  @belongsTo(() => ClassCode, {
    foreignKey: 'codeId',
  })
  public code: BelongsTo<typeof ClassCode>

  @column()
  public cancellationReason: string | null

  @column()
  public expirationDate: Date | string | DateTime | null

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
