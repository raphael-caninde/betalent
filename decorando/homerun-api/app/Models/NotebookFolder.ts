import { DateTime } from 'luxon'
import { BaseModel, BelongsTo, belongsTo, column, hasMany, HasMany } from '@ioc:Adonis/Lucid/Orm'
import Client from './Client'
import Notebook from './Notebook'

export default class NotebookFolder extends BaseModel {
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

  @hasMany(() => Notebook)
  public notebooks: HasMany<typeof Notebook>

  public serializeExtras() {
    return {
      notebooksCount: this.$extras.notebooksCount ?? null,
    }
  }
}
