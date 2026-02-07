import { BaseModel, column, hasMany, HasMany } from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import { DateTime } from 'luxon'
import MockCategoryClientRating from './MockCategoryClientRating'
import MockExam from './MockExam'

export default class MockCategories extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()
  public serializeExtras = true

  @column({ isPrimary: true })
  public id: number

  @column({})
  public name: string

  @column({})
  public isFree: boolean

  @hasMany(() => MockExam, {
    foreignKey: 'categoryId',
  })
  public mock: HasMany<typeof MockExam>

  @hasMany(() => MockCategoryClientRating, {
    foreignKey: 'categoryId',
  })
  public rating: HasMany<typeof MockCategoryClientRating>

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime
}
