import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'orders'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('status', [
          'pending',
          'awaiting_payment',
          'paid',
          'dispatched',
          'refunded',
          'delivered',
          'draft',
          'cancelled',
        ])
        .notNullable()
        .defaultTo('pending')
        .alter()
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table
        .enum('status', ['pending', 'paid', 'refunded', 'delivered', 'draft', 'cancelled'])
        .notNullable()
        .defaultTo('pending')
        .alter()
    })
  }
}
