import { DateTime } from 'luxon'
import { BaseModel, column, hasOne, HasOne } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'

export default class RankingTracking extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @column()
  public total: number

  @column()
  public client: Client

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasOne(() => Client, {
    foreignKey: 'id',
    localKey: 'clientId',
  })
  public clientRelation: HasOne<typeof Client>
}
