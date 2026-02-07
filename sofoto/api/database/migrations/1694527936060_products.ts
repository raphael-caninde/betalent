import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'products'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()
      table.string('name', 250)
      table.string('slug', 250)
      table.decimal('price', 10, 2)
      table.integer('days_to_deliver').nullable()
      table.string('size', 250)
      table.enum('type', ['physical', 'digital'])
      table
        .integer('sub_type_id')
        .unsigned()
        .references('id')
        .inTable('product_sub_types')
        .onDelete('CASCADE')
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
