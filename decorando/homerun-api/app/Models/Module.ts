import { DateTime } from 'luxon'
import { BaseModel, column, HasMany, hasMany, ManyToMany, manyToMany } from '@ioc:Adonis/Lucid/Orm'
import Content from 'App/Models/Content'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Class from './Class'
import Client from './Client'

export default class Module extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public name: string

  @column()
  public description: string

  @column()
  public isFree: boolean

  @column()
  public showPercentage: boolean

  @column()
  public image: string

  @column()
  public categoryId: number

  @column()
  public url: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @hasMany(() => Content)
  public contents: HasMany<typeof Content>

  @manyToMany(() => Class, {
    pivotTable: 'class_modules',
    localKey: 'id',
    pivotForeignKey: 'module_id',
    pivotRelatedForeignKey: 'class_id',
  })
  public classes: ManyToMany<typeof Class>

  @manyToMany(() => Client, {
    pivotTable: 'client_last_access_modules',
    pivotTimestamps: true,
  })
  public accessedModules: ManyToMany<typeof Client>

  @manyToMany(() => Module, {
    pivotTable: 'client_favorite_modules',
    pivotTimestamps: true,
  })
  public favoriteModules: ManyToMany<typeof Module>
}
