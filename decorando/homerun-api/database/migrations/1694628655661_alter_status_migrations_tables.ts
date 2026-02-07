import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'status_migrations'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('status', [
          'CLIENT_MIGRATED',
          'MIGRATING_QUESTIONS_DATA',
          'MIGRATING_ADDRESS_DATA',
          'MIGRATING_CLASSES_DATA',
          'MIGRATING_NOTEBOOKS_DATA',
          'MIGRATING_NOTEBOOK_RESPONSES_DATA',
          'MIGRATING_MODULE_DATA',
          'MIGRATING_MODULE_COMMENT_DATA',
          'MIGRATING_MODULE_ERROR_DATA',
          'MIGRATING_QUESTION_COMMENT_DATA',
          'MIGRATING_QUESTION_ERROR_DATA',
          'MIGRATING_QUESTION_REMINDER_DATA',
          'MIGRATING_FILTERS_DATA',
          'MIGRATING_MOCK_RESPONSES_TRAINING_DATA',
          'MIGRATING_MOCK_RESPONSES_DATA',
          'FINISHED',
          'ERROR',
        ])
        .alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('status', [
          'CLIENT_MIGRATED',
          'MIGRATING_QUESTIONS_DATA',
          'MIGRATING_ADDRESS_DATA',
          'MIGRATING_CLASSES_DATA',
          'MIGRATING_NOTEBOOKS_DATA',
          'MIGRATING_NOTEBOOK_RESPONSES_DATA',
          'MIGRATING_MODULE_DATA',
          'MIGRATING_MODULE_COMMENT_DATA',
          'MIGRATING_MODULE_ERROR_DATA',
          'MIGRATING_QUESTION_COMMENT_DATA',
          'MIGRATING_QUESTION_ERROR_DATA',
          'MIGRATING_QUESTION_REMINDER_DATA',
          'MIGRATING_FILTERS_DATA',
          'MIGRATING_MOCK_RESPONSES_TRAINING_DATA',
          'MIGRATING_MOCK_RESPONSES_DATA',
          'FINISHED',
        ])
        .alter()
    })
  }
}
