import { DateTime } from 'luxon'
import {
  afterSave,
  BaseModel,
  BelongsTo,
  belongsTo,
  column,
  hasMany,
  HasMany,
  HasOne,
  hasOne,
  ManyToMany,
  manyToMany,
} from '@ioc:Adonis/Lucid/Orm'
import Filter from './Filter'
import SubMatter from './SubMatter'
import CamelCaseNamingStrategy from 'App/Strategies/CamelCaseNamingStrategy'
import Client from './Client'
// import { string } from '@ioc:Adonis/Core/Helpers'
// import he from 'he'
import Notebook from './Notebook'
import MockQuestions from './MockQuestions'
import MockExam from './MockExam'
import MockResponses from './MockResponses'
import MockResponsesTraining from './MockResponsesTraining'
import QuestionResponse from './QuestionResponse'
import Admin from './Admin'

export default class Question extends BaseModel {
  public static namingStrategy = new CamelCaseNamingStrategy()

  @column({ isPrimary: true })
  public id: number

  @column()
  public userId: string

  @belongsTo(() => Admin, {
    foreignKey: 'userId',
  })
  public admin: BelongsTo<typeof Admin>

  @column()
  public title: string

  @column()
  public description: string

  @column()
  public explanation: string

  @column()
  public isTrue: boolean

  @column()
  public filterIds: JSON

  @column()
  public isAccepted: boolean

  @column()
  public isFromClient: boolean

  @column()
  public reasonRefused: string

  @column()
  public iaGenerated: boolean

  @column.dateTime({ autoCreate: true })
  public createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  public updatedAt: DateTime

  public serializeExtras() {
    const toSerialize = {}

    toSerialize['commentsCount'] = this.$extras.commentsCount ?? this.$extras.commentsCount
    toSerialize['remindersCount'] = this.$extras.remindersCount ?? this.$extras.remindersCount
    toSerialize['lastResponseIncorrect'] =
      this.$extras.lastResponseIncorrect ?? this.$extras.lastResponseIncorrect
    // toSerialize['subMatterId'] = this.$extras.sub_matter_id ?? this.$extras.sub_matter_id
    toSerialize['position'] = this.$extras.position
      ? this.$extras.position
      : this.$extras.pivot_position ?? this.$extras.pivot_position

    return toSerialize
  }

  @afterSave()
  public static async standardValues(question: Question) {
    question.isAccepted = question.iaGenerated ? question.isAccepted : true
    question.isFromClient = question.isFromClient ? question.isFromClient : false
  }

  @manyToMany(() => Notebook, {
    pivotTable: 'notebook_questions',
  })
  public notebooks: ManyToMany<typeof Notebook>

  @hasMany(() => MockQuestions, {
    localKey: 'id',
    foreignKey: 'questionId',
  })
  public questionsExams: HasMany<typeof MockQuestions>

  @manyToMany(() => Filter, {
    pivotTable: 'question_filters',
    pivotTimestamps: true,
  })
  public filters: ManyToMany<typeof Filter>

  @manyToMany(() => SubMatter, {
    pivotTable: 'question_sub_matters',
    pivotColumns: ['position as test'],
    pivotTimestamps: true,
  })
  public subMatters: ManyToMany<typeof SubMatter>

  @manyToMany(() => Client, {
    pivotTable: 'question_comments',
    pivotColumns: ['id', 'text', 'is_readed', 'is_accepted'],
    pivotTimestamps: true,
  })
  public clientComments: ManyToMany<typeof Client>

  @manyToMany(() => Client, {
    pivotTable: 'question_reminders',
    pivotColumns: ['id', 'question_id', 'text'],
    pivotTimestamps: true,
  })
  public clientReminders: ManyToMany<typeof Client>

  @manyToMany(() => Client, {
    pivotTable: 'question_errors',
    pivotColumns: ['text', 'is_readed', 'is_corrected', 'answer', 'app_version', 'os_version'],
    pivotTimestamps: true,
  })
  public clientErrors: ManyToMany<typeof Client>

  @manyToMany(() => Client, {
    pivotTable: 'question_responses',
    pivotColumns: ['client_response', 'is_current'],
    pivotTimestamps: true,
  })
  public clientResponses: ManyToMany<typeof Client>

  @manyToMany(() => MockExam, {
    pivotTable: 'mock_questions',
    localKey: 'id',
    pivotForeignKey: 'question_id',
    pivotRelatedForeignKey: 'mock_id',
    pivotColumns: ['position'],
    pivotTimestamps: true,
  })
  public mockExams: ManyToMany<typeof MockExam>

  @hasMany(() => MockResponses, {
    foreignKey: 'questionId',
  })
  public mockResponses: HasMany<typeof MockResponses>

  @hasMany(() => MockResponsesTraining, {
    foreignKey: 'questionId',
  })
  public mockTrainingResponses: HasMany<typeof MockResponsesTraining>

  @hasOne(() => MockResponsesTraining)
  public lastTrainingResponse: HasOne<typeof MockResponsesTraining>

  @hasMany(() => QuestionResponse)
  public responses: HasMany<typeof QuestionResponse>
}
