import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'class_clients'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('is_lifetime').after('is_refunded').defaultTo(false)
    })
  }
  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('is_lifetime')
    })
  }
}
