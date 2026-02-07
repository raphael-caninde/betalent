import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'promotional_landing_page_leads'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.uuid('client_id').notNullable()
      table.foreign('client_id').references('id').inTable('clients').onDelete('CASCADE')
      table.integer('class_id').unsigned().notNullable()
      table.foreign('class_id').references('id').inTable('classes').onDelete('CASCADE')
      table.integer('promo_lp_id').unsigned().notNullable()
      table
        .foreign('promo_lp_id')
        .references('id')
        .inTable('promotional_landing_pages')
        .onDelete('CASCADE')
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
