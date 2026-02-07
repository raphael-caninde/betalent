import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'module_comments'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.uuid('client_id').notNullable()
      table.foreign('client_id').references('id').inTable('clients').onDelete('CASCADE')
      table.integer('content_id').unsigned().notNullable()
      table.foreign('content_id').references('id').inTable('contents').onDelete('CASCADE')
      table.text('text')
      table.text('response')
      table.boolean('is_readed')
      table.boolean('is_approved')
      table.timestamp('created_at', { precision: 0 }).defaultTo(this.raw('NOW(0)'))
      table.timestamp('updated_at', { precision: 0 }).defaultTo(this.raw('NOW(0) ON UPDATE NOW(0)'))
    })
  }

  public async down() {
    this.schema.dropTableIfExists(this.tableName)
  }
}
