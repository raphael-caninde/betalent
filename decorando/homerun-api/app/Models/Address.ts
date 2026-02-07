import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class Address extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true, serializeAs: null })
  public id: number

  @column({ serializeAs: null })
  public clientId: string

  @column()
  public street: string | null = null

  @column()
  public number: number | null = null

  @column()
  public district: string | null = null

  @column()
  public cep: string | null = null

  @column()
  public city: string | null = null

  @column()
  public uf: string | null = null

  @column.dateTime({ autoCreate: true, serializeAs: null })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, serializeAs: null })
  public updatedAt: DateTime

  @belongsTo(() => Client, {
    localKey: 'clientId',
    foreignKey: 'id',
  })
  public client: BelongsTo<typeof Client>
}
