import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'question_comments'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('question_id').unsigned().notNullable().index()
      table.foreign('question_id').references('id').inTable('questions').onDelete('CASCADE')
      table.uuid('client_id').notNullable().index()
      table.foreign('client_id').references('id').inTable('clients').onDelete('CASCADE')
      table.text('text')
      table.boolean('is_readed')
      table.boolean('is_accepted')
      table.timestamp('created_at', { precision: 0 }).defaultTo(this.raw('NOW(0)'))
      table.timestamp('updated_at', { precision: 0 }).defaultTo(this.raw('NOW(0) ON UPDATE NOW(0)'))
    })
  }

  public async down() {
    this.schema.dropTableIfExists(this.tableName)
  }
}
