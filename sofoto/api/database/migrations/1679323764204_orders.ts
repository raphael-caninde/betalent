import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'orders'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id')
      table
        .integer('client_id')
        .unsigned()
        .references('id')
        .inTable('clients')
        .onUpdate('CASCADE')
        .onDelete('CASCADE')
        .notNullable()
      table.float('value').notNullable()
      table
        .enum('status', ['pending', 'paid', 'refunded', 'delivered', 'draft', 'cancelled'])
        .notNullable()
        .defaultTo('pending')
      table.enum('payment_method', ['credit_card', 'pix']).nullable()
      table.string('mercado_pago_payment_id').nullable()
      table.timestamp('created_at', { useTz: true })
      table.timestamp('updated_at', { useTz: true })
    })
  }

  public async down() {
    this.schema.dropTable(this.tableName)
  }
}
