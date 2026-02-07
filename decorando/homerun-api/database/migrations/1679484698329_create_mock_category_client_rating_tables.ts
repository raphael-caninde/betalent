import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'mock_category_client_ratings'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.integer('category_id').unsigned().notNullable()
      table.foreign('category_id').references('id').inTable('mock_categories').onDelete('CASCADE')
      table.string('client_id').notNullable()
      table.foreign('client_id').references('id').inTable('clients').onDelete('CASCADE')
      table.integer('rating')
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
