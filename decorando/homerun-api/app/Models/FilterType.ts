import { DateTime } from 'luxon'
import { BaseModel, column, HasMany, hasMany } from '@ioc:Adonis/Lucid/Orm'
import Filter from './Filter'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'

export default class FilterType extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public name: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => Filter, {
    localKey: 'id',
    foreignKey: 'typeId',
  })
  public filters: HasMany<typeof Filter>
}
