import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'mock_responses'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('question_id').unsigned().notNullable()
      table.foreign('question_id').references('id').inTable('questions').onDelete('CASCADE')
      // table.integer('mock_id').unsigned().notNullable()
      // table.foreign('mock_id').references('id').inTable('mock_exams').onDelete('CASCADE')
      // table.uuid('client_id').notNullable()
      // table.foreign('client_id').references('id').inTable('clients').onDelete('CASCADE')
      table.integer('resolution_id').unsigned().notNullable() //check table usage
      table
        .foreign('resolution_id')
        .references('id')
        .inTable('mock_resolutions')
        .onDelete('CASCADE')
      table.boolean('client_response')
      table.timestamp('created_at', { precision: 0 }).defaultTo(this.raw('NOW(0)'))
      table.timestamp('updated_at', { precision: 0 }).defaultTo(this.raw('NOW(0) ON UPDATE NOW(0)'))
    })
  }

  public async down() {
    this.schema.dropTableIfExists(this.tableName)
  }
}
