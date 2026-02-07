import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'client_filter_folders_pivot'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('client_filter_folder_id').unsigned().notNullable()
      table
        .foreign('client_filter_folder_id')
        .references('id')
        .inTable('client_filter_folders')
        .onDelete('CASCADE')
      table.integer('client_filter_id').unsigned().notNullable()
      table
        .foreign('client_filter_id')
        .references('id')
        .inTable('client_filters')
        .onDelete('CASCADE')
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
