import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'mock_categories'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table.string('name')
      table.boolean('is_free')
      table.timestamp('created_at', { precision: 0 }).defaultTo(this.raw('NOW(0)'))
      table.timestamp('updated_at', { precision: 0 }).defaultTo(this.raw('NOW(0) ON UPDATE NOW(0)'))
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
