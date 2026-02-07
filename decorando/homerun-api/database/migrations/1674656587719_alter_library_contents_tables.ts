import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'library_contents'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropForeign('file_id')
      table.dropColumn('file_id')
      table.integer('library_id').unsigned().notNullable().index().after('content_id')
      table.foreign('library_id').references('id').inTable('libraries').onDelete('CASCADE')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.foreign('file_id').references('id').inTable('library_files').onDelete('CASCADE')
      table.dropForeign('library_id')
      table.dropColumn('library_id')
    })
  }
}
