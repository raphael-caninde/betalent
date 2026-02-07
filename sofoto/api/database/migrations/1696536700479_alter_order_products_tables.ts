import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'order_products'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dateTime('image_taken_at').after('image_url')
      table.string('image_name').after('image_url')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('image_taken_at')
      table.dropColumn('image_name')
    })
  }
}
