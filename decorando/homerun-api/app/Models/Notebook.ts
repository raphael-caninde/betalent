import {
  BaseModel,
  belongsTo,
  BelongsTo,
  column,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import { DateTime } from 'luxon'
import NotebookFolder from './NotebookFolder'
import Question from './Question'

export default class Notebook extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column({})
  public clientId: string

  @column({})
  public notebookFolderId: number

  @belongsTo(() => NotebookFolder)
  public folder: BelongsTo<typeof NotebookFolder>

  @column({})
  public name: string

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  @manyToMany(() => Question, {
    pivotTable: 'notebook_questions',
  })
  public questions: ManyToMany<typeof Question>

  public serializeExtras() {
    return {
      questions: this.$extras.questions_count ?? null,
      date: this.createdAt ? this.createdAt.toFormat('MM/yyyy') : null,
    }
  }
}
