import { DateTime } from 'luxon'
import {
  BaseModel,
  BelongsTo,
  belongsTo,
  column,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import ClientFilter from './ClientFilter'

export default class ClientFilterFolder extends BaseModel {
  @column({ isPrimary: true })
  public id: number

  @column()
  public clientId: string

  @belongsTo(() => Client)
  public client: BelongsTo<typeof Client>

  @column()
  public name: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => ClientFilter, {
    pivotTable: 'client_filter_folders_pivot',
    pivotRelatedForeignKey: 'client_filter_id',
  })
  public clientFilters: ManyToMany<typeof ClientFilter>

  public serializeExtras() {
    return {
      clientFiltersCount: this.$extras.clientFiltersCount ?? null,
    }
  }
}
