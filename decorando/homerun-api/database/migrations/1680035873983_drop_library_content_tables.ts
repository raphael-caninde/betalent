import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'library_contents'

  public async up() {
    this.schema.dropTableIfExists(this.tableName)
  }

  public async down() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('file_id').unsigned().notNullable()
      table.foreign('file_id').references('id').inTable('library_files').onDelete('CASCADE')
      table.integer('content_id').unsigned().notNullable()
      table.foreign('content_id').references('id').inTable('contents').onDelete('CASCADE')
      table.timestamp('created_at', { precision: 0 }).defaultTo(this.raw('NOW(0)'))
      table.timestamp('updated_at', { precision: 0 }).defaultTo(this.raw('NOW(0) ON UPDATE NOW(0)'))
    })
  }
}
