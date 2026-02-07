import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import { DateTime } from 'luxon'

import Client from './Client'

export default class ClientAddress extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: number

  @belongsTo(() => Client, {
    foreignKey: 'clientId',
  })
  public client: BelongsTo<typeof Client>

  @column()
  public cep: string

  @column()
  public address: string

  @column()
  public neighborhood: string

  @column()
  public number: string

  @column()
  public complement: string | null

  @column()
  public city: string

  @column()
  public state: string

  @column()
  public isChargeAddress: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
