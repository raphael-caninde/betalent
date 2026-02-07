import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'client_last_access_modules'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.uuid('client_id').notNullable()
      table.foreign('client_id').references('id').inTable('clients').onDelete('CASCADE')
      table.integer('module_id').unsigned().notNullable()
      table.foreign('module_id').references('id').inTable('modules').onDelete('CASCADE')
      table.dateTime('last_access')
      /**
       * Uses timestamptz for PostgreSQL and DATETIME2 for MSSQL
       */
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
