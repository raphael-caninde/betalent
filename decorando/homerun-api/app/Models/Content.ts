import { DateTime } from 'luxon'
import {
  BaseModel,
  column,
  manyToMany,
  hasMany,
  ManyToMany,
  HasMany,
  belongsTo,
  BelongsTo,
} from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import LibraryFile from './LibraryFile'
import ModuleComment from 'App/Models/ModuleComment'
import Client from './Client'
import Module from './Module'

export default class Content extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public moduleId: number

  @belongsTo(() => Module)
  public module: BelongsTo<typeof Module>

  @column()
  public name: string

  @column()
  public description: string

  @column()
  public day: number

  @column()
  public position: number

  @column()
  public expirationDate: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @column()
  public isFinished: boolean

  public serializeExtras() {
    const toSerialize = {}

    toSerialize['timesFinished'] = this.$extras.timesFinished ?? this.$extras.timesFinished
    toSerialize['pdfs'] = this.$extras.pdfs ?? this.$extras.pdfs

    return toSerialize
  }

  @manyToMany(() => LibraryFile, {
    pivotTable: 'content_files',
    pivotRelatedForeignKey: 'file_id',
  })
  public files: ManyToMany<typeof LibraryFile>

  @hasMany(() => ModuleComment)
  public comments: HasMany<typeof ModuleComment>

  @manyToMany(() => Client, {
    pivotTable: 'module_client_statuses',
    pivotColumns: ['is_finished'],
  })
  public status: ManyToMany<typeof Client>
}
