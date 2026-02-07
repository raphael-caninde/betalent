import { DateTime } from 'luxon'
import {
  BaseModel,
  BelongsTo,
  belongsTo,
  column,
  manyToMany,
  ManyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import Library from './Library'
import Content from './Content'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Client from './Client'

export default class LibraryFile extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public libraryId: number

  @belongsTo(() => Library)
  public library: BelongsTo<typeof Library>

  @column()
  public name: string

  @column()
  public file: string

  @column()
  public url: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  public serializeExtras() {
    const toSerialize = {}

    toSerialize['downloaded'] = this.$extras.downloaded ?? this.$extras.downloaded

    return toSerialize
  }

  @manyToMany(() => Client, {
    pivotTable: 'file_client_statuses',
    pivotForeignKey: 'file_id',
  })
  public client: ManyToMany<typeof Client>

  @manyToMany(() => Content, {
    pivotTable: 'content_files',
    pivotForeignKey: 'file_id',
  })
  public content: ManyToMany<typeof Content>
}
