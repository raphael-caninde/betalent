import { BaseModel, BelongsTo, belongsTo, column } from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Client from './Client'
import MockCategories from './MockCategories'

export default class MockCategoryClientRating extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column({})
  public categoryId: number

  @belongsTo(() => MockCategories, {
    foreignKey: 'categoryId',
  })
  public resolution: BelongsTo<typeof MockCategories>

  @column({})
  public clientId: string

  @belongsTo(() => Client, {
    foreignKey: 'clientId',
  })
  public question: BelongsTo<typeof Client>

  @column({})
  public rating: number
}
