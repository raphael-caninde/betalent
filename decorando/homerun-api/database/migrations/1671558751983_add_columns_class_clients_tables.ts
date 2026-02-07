import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'class_clients'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.boolean('is_canceled').after('class_id').defaultTo(false)
      table.string('cancellation_reason').after('is_canceled').nullable()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('is_canceled')
      table.dropColumn('cancellation_reason')
    })
  }
}
