import { DateTime } from 'luxon'
import { BaseModel, column, ManyToMany, manyToMany } from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import ClientFilterFolder from './ClientFilterFolder'

export default class ClientFilter extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @column()
  public name: string

  @column()
  public filterIds: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => ClientFilterFolder, {
    pivotTable: 'client_filter_folders_pivot',
    pivotRelatedForeignKey: 'client_filter_folder_id',
  })
  public folders: ManyToMany<typeof ClientFilterFolder>
}
