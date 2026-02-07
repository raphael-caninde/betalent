import BaseSchema from '@ioc:Adonis/Lucid/Schema'

export default class extends BaseSchema {
  protected tableName = 'orders'

  public async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dateTime('paid_at').after('status')
      table.string('qr_code').after('mercado_pago_payment_id')
    })
  }

  public async down() {
    this.schema.alterTable(this.tableName, (table) => {
      table.dropColumn('paid_at')
      table.dropColumn('qr_code')
    })
  }
}
