import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'status_migrations'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table
        .uuid('client_id')
        .references('id')
        .inTable('clients')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
        .primary()
        .notNullable()
      table.enum('status', [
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
      table.text('exception')
      table.dateTime('started_at').notNullable()
      table.dateTime('finished_at')
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
