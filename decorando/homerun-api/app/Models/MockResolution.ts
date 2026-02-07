import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column, HasMany, hasMany } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import MockExam from './MockExam'
import MockResponses from './MockResponses'

export default class MockResolution extends BaseModel {
  public serializeExtras = true

  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @belongsTo(() => Client, {
    foreignKey: 'clientId',
  })
  public client: BelongsTo<typeof Client>

  @column()
  public conclusionTime: string

  @column()
  public points: number

  @column()
  public mockId: number

  @belongsTo(() => MockExam, {
    foreignKey: 'mockId',
  })
  public mockExam: BelongsTo<typeof MockExam>

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => MockResponses, {
    foreignKey: 'resolutionId',
  })
  public questionResponses: HasMany<typeof MockResponses>
}
