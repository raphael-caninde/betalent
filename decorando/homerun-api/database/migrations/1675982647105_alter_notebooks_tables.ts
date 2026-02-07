import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'notebooks'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .integer('notebook_folder_id')
        .unsigned()
        .references('id')
        .inTable('notebook_folders')
        .onDelete('CASCADE')
        .onUpdate('CASCADE')
        .after('client_id')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('folder_id')
    })
  }
}
